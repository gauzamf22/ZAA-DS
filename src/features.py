"""Feature engineering dan preprocessing yang aman dari leakage."""
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import KFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def split_X_y(df, target):
    """Pisahkan fitur dan target."""
    X = df.drop(columns=[target])
    y = df[target]
    return X, y


def build_preprocessor(X, scale_numeric=True):
    """Bangun ColumnTransformer untuk kolom numerik dan kategorikal."""
    numeric_cols = X.select_dtypes(include=[np.number, "bool"]).columns.tolist()
    categorical_cols = X.select_dtypes(exclude=[np.number, "bool"]).columns.tolist()

    numeric_steps = [("imputer", SimpleImputer(strategy="median"))]
    if scale_numeric:
        numeric_steps.append(("scaler", StandardScaler()))
    numeric_pipe = Pipeline(numeric_steps)

    categorical_pipe = Pipeline(
        [
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )
    return ColumnTransformer(
        transformers=[
            ("num", numeric_pipe, numeric_cols),
            ("cat", categorical_pipe, categorical_cols),
        ],
        remainder="drop",
        verbose_feature_names_out=False,
    )


def add_titanic_features(df):
    """Tambahkan fitur turunan Titanic yang lazim dipakai."""
    out = df.copy()
    out["FamilySize"] = out["SibSp"].fillna(0) + out["Parch"].fillna(0) + 1
    out["IsAlone"] = (out["FamilySize"] == 1).astype(int)
    out["AgeMissing"] = out["Age"].isna().astype(int)
    out["Age"] = out["Age"].fillna(out["Age"].median())
    out["FareLog"] = np.log1p(out["Fare"].clip(lower=0))
    out["CabinKnown"] = out["Cabin"].notna().astype(int)
    return out


def add_date_features(df, date_col):
    """Ekstrak fitur kalender dari satu kolom tanggal."""
    out = df.copy()
    dates = pd.to_datetime(out[date_col])
    out["year"] = dates.dt.year
    out["month"] = dates.dt.month
    out["day"] = dates.dt.day
    out["dayofweek"] = dates.dt.dayofweek
    out["quarter"] = dates.dt.quarter
    out["is_weekend"] = dates.dt.dayofweek.isin([5, 6]).astype(int)
    return out


def add_lag_features(df, value_col, lags=(1, 7), window=7):
    """Tambahkan lag dan rolling mean berdasarkan urutan baris."""
    out = df.copy()
    for lag in lags:
        out[f"{value_col}_lag_{lag}"] = out[value_col].shift(lag)
    out[f"{value_col}_roll_mean_{window}"] = (
        out[value_col].shift(1).rolling(window).mean()
    )
    return out


def target_encode_with_cv(train, col, target, n_splits=5, smoothing=10, seed=42):
    """Target encoding out of fold untuk mencegah leakage."""
    train = train.reset_index(drop=True)
    prior = train[target].mean()
    encoded = pd.Series(index=train.index, dtype=float)
    kf = KFold(n_splits=n_splits, shuffle=True, random_state=seed)
    for tr_idx, va_idx in kf.split(train):
        tr = train.iloc[tr_idx]
        stats = tr.groupby(col)[target].agg(["mean", "count"])
        smooth = (stats["mean"] * stats["count"] + prior * smoothing) / (stats["count"] + smoothing)
        encoded.iloc[va_idx] = train.iloc[va_idx][col].map(smooth).fillna(prior).values
    return encoded
