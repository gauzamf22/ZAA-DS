"""Unit test inti untuk helper src yang tidak bergantung dataset unduhan."""
import sys
import unittest
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from src import ara, data, evaluation, features, paths, text  # noqa: E402


class TestPaths(unittest.TestCase):
    def test_root_and_data_dirs(self):
        self.assertEqual(paths.find_project_root(), ROOT)
        self.assertTrue((ROOT / "requirements.txt").exists())
        self.assertEqual(paths.DATA_RAW.name, "raw")
        self.assertEqual(paths.DATA_ARA.name, "ara_practice")
        self.assertEqual(paths.DATA_PROCESSED.name, "processed")


class TestDataGenerators(unittest.TestCase):
    def test_ara_shapes_and_leakage_column(self):
        bundle = data.make_ara_practice_data()
        train, test, labels, sample = (
            bundle["train"],
            bundle["test"],
            bundle["labels"],
            bundle["sample_submission"],
        )
        self.assertEqual(len(train), 2000)
        self.assertEqual(len(test), 800)
        self.assertEqual(len(labels), 800)
        self.assertEqual(len(sample), 800)
        self.assertEqual(train.duplicated().sum(), 10)
        self.assertTrue(train["cancellation_reason"].notna().eq(train["churn"].eq(1)).all())
        self.assertNotIn("cancellation_reason", test.columns)
        self.assertNotIn("churn", test.columns)
        self.assertTrue(0.18 <= train["churn"].mean() <= 0.32)
        self.assertEqual(list(sample.columns), ["customer_id", "churn"])
        self.assertTrue(train["total_charges"].isna().any())
        self.assertTrue(train["city_tier"].isna().any())

    def test_ara_is_deterministic(self):
        a = data.make_ara_practice_data(seed=42)
        b = data.make_ara_practice_data(seed=42)
        pd.testing.assert_frame_equal(a["train"], b["train"])
        pd.testing.assert_frame_equal(a["test"], b["test"])

    def test_time_series_and_ab_shapes(self):
        ts = data.make_time_series_data()
        self.assertEqual(len(ts), 730)
        self.assertEqual(list(ts.columns[:2]), ["date", "sales"])
        self.assertTrue((ts["sales"] >= 0).all())
        ab = data.make_ab_test_data()
        self.assertEqual(len(ab), 20000)
        self.assertEqual(set(ab["group"]), {"control", "treatment"})
        self.assertTrue(ab["converted"].isin([0, 1]).all())

    def test_faq_rows(self):
        faq = data.make_faq_data()
        self.assertEqual(len(faq), 30)
        self.assertEqual(list(faq.columns), ["faq_id", "question", "answer"])
        self.assertTrue(faq["question"].notna().all())


class TestFeaturesAndEvaluation(unittest.TestCase):
    def test_preprocessor_fits_and_transforms(self):
        df = pd.DataFrame(
            {
                "num": [1.0, np.nan, 3.0, 4.0],
                "cat": ["a", "b", "a", None],
                "target": [0, 1, 0, 1],
            }
        )
        X, y = features.split_X_y(df, "target")
        pre = features.build_preprocessor(X)
        out = pre.fit_transform(X)
        self.assertEqual(out.shape[0], 4)
        self.assertFalse(np.isnan(out).any())
        self.assertEqual(len(y), 4)

    def test_titanic_and_date_features(self):
        df = pd.DataFrame(
            {
                "SibSp": [0, 1, 0],
                "Parch": [0, 0, 2],
                "Age": [22.0, np.nan, 35.0],
                "Fare": [7.25, 71.28, 8.05],
                "Cabin": [None, "C85", None],
            }
        )
        out = features.add_titanic_features(df)
        self.assertEqual(out["FamilySize"].tolist(), [1, 2, 3])
        self.assertEqual(out["IsAlone"].tolist(), [1, 0, 0])
        self.assertEqual(out["AgeMissing"].tolist(), [0, 1, 0])
        self.assertTrue(out["Age"].notna().all())

        dated = features.add_date_features(pd.DataFrame({"d": ["2024-01-06", "2024-01-08"]}), "d")
        self.assertEqual(dated["dayofweek"].tolist(), [5, 0])
        self.assertEqual(dated["is_weekend"].tolist(), [1, 0])

    def test_target_encoding_is_out_of_fold(self):
        df = pd.DataFrame(
            {"cat": ["a", "b", "a", "b", "c"] * 4, "y": [0, 1, 0, 1, 0] * 4}
        )
        enc = features.target_encode_with_cv(df, "cat", "y", n_splits=4)
        self.assertEqual(len(enc), len(df))
        self.assertFalse(enc.isna().any())

    def test_classification_metrics_and_thresholds(self):
        y = np.array([0, 0, 1, 1, 1, 0])
        proba = np.array([0.1, 0.2, 0.8, 0.7, 0.4, 0.3])
        metrics = evaluation.classification_metrics(y, proba, threshold=0.5)
        expected = {"accuracy": 0.8333, "precision": 1.0, "recall": 0.6667, "f1": 0.8}
        for key, value in expected.items():
            self.assertAlmostEqual(metrics[key], value, places=3)
        self.assertIn("roc_auc", metrics)
        self.assertIn("log_loss", metrics)
        table = evaluation.threshold_table(y, proba, thresholds=[0.3, 0.5, 0.7])
        self.assertEqual(len(table), 3)
        self.assertEqual(table["threshold"].tolist(), [0.3, 0.5, 0.7])

    def test_regression_metrics(self):
        y = np.array([3.0, 5.0, 7.0, 9.0])
        pred = np.array([3.0, 4.0, 7.0, 10.0])
        m = evaluation.regression_metrics(y, pred)
        self.assertAlmostEqual(m["MAE"], 0.5, places=3)
        self.assertAlmostEqual(m["RMSE"], np.sqrt(0.5), places=3)
        self.assertLess(m["R2"], 1.0)

    def test_best_threshold_cost_and_blend(self):
        y = np.array([0, 0, 1, 1])
        proba = np.array([0.1, 0.2, 0.8, 0.9])
        best, table = evaluation.best_threshold_by_cost(
            y, proba, cost_fn=500, cost_fp=30, thresholds=np.round(np.arange(0.1, 0.91, 0.1), 2)
        )
        self.assertIn("threshold", best)
        self.assertEqual(best["cost"], table["cost"].min())
        blended = evaluation.blend_proba(np.array([0.2, 0.8]), np.array([0.4, 0.6]), weights=[0.5, 0.5])
        np.testing.assert_allclose(blended, np.array([0.3, 0.7]))

    def test_oof_predict_and_cv(self):
        rng = np.random.default_rng(0)
        X = pd.DataFrame(rng.normal(size=(60, 4)), columns=list("abcd"))
        y = pd.Series((X["a"] + rng.normal(scale=0.5, size=60) > 0).astype(int))
        model = LogisticRegression(random_state=42)
        cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
        oof = evaluation.oof_predict(model, X, y, cv)
        self.assertEqual(oof.shape, (60,))
        self.assertTrue(((oof >= 0) & (oof <= 1)).all())
        summary = evaluation.cross_validate_model(model, X, y, cv, scoring=["accuracy", "roc_auc"])
        self.assertIn("roc_auc", summary)
        self.assertIn("accuracy", summary)
        self.assertGreater(summary["roc_auc"], 0.7)


class TestAraAndText(unittest.TestCase):
    def test_validate_submission_ok_and_errors(self):
        test = pd.DataFrame({"customer_id": ["a", "b"]})
        good = pd.DataFrame({"customer_id": ["a", "b"], "churn": [0.2, 0.7]})
        result = ara.validate_submission(good, test)
        self.assertTrue(result["valid"])
        bad = pd.DataFrame({"customer_id": ["a", "x"], "churn": [1.2, -0.1]})
        result_bad = ara.validate_submission(bad, test)
        self.assertFalse(result_bad["valid"])
        self.assertGreaterEqual(len(result_bad["errors"]), 2)

    def test_save_and_score_submission(self):
        import tempfile

        sub = pd.DataFrame({"customer_id": ["a", "b", "c"], "churn": [0.9, 0.2, 0.6]})
        labels = pd.DataFrame({"customer_id": ["a", "b", "c"], "churn": [1, 0, 1]})
        score = ara.score_submission(sub, labels)
        self.assertGreater(score["accuracy"], 0.9)
        with tempfile.TemporaryDirectory() as tmp:
            path = ara.save_submission(sub, Path(tmp) / "sub.csv")
            self.assertTrue(path.exists())
            self.assertEqual(len(pd.read_csv(path)), 3)

    def test_clean_text(self):
        raw = "  Beli SEKARANG https://contoh.id promo 100%!! "
        cleaned = text.clean_text(raw)
        self.assertEqual(cleaned, "beli sekarang promo")


if __name__ == "__main__":
    unittest.main()
