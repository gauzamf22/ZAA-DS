"""Pembersihan teks sederhana untuk latihan NLP."""
import re


def clean_text(text):
    """Lowercase, hapus URL, angka, tanda baca, dan spasi berlebih."""
    text = str(text).lower()
    text = re.sub(r"http\S+|www\.\S+", " ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text
