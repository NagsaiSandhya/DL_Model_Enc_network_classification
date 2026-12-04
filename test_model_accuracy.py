"""Test the trained VPN classifier and print screenshot-ready accuracy metrics.

Loads models/vpn_classifier.pkl + the held-out test split, predicts, and
prints accuracy, precision, recall, F1, per-class scores and confusion matrix.
Run:  .venv\\Scripts\\activate
      python test_model_accuracy.py
"""
import json
import pickle
from pathlib import Path

import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    precision_recall_fscore_support,
)

ROOT = Path(__file__).resolve().parent
BAR = "=" * 62


def main():
    print(BAR)
    print(" MODEL ACCURACY TEST  |  vpn_classifier.pkl (RandomForest v1.0.0)")
    print(BAR)

    with open(ROOT / "models" / "vpn_classifier.pkl", "rb") as f:
        artifact = pickle.load(f)
    pipe = artifact["pipeline"]
    features = list(artifact["feature_names"])

    df = pd.read_csv(ROOT / "data" / "processed" / "features_windows.csv")
    split = json.load(open(ROOT / "data" / "processed" / "split_groups.json"))
    test_groups = split["test_groups"]
    assert not (set(test_groups) & set(split["train_groups"])), "leakage!"

    mask = df["group"].isin(test_groups)
    X = df.loc[mask, features].to_numpy(dtype=float)
    y = df.loc[mask, "vpn_label_id"].to_numpy(dtype=int)
    pred = pipe.predict(X)

    acc = accuracy_score(y, pred)
    prec, rec, f1, _ = precision_recall_fscore_support(y, pred, average="weighted", zero_division=0)
    cm = confusion_matrix(y, pred)

    print(f" Test samples : {len(y)} windows from {len(test_groups)} unseen captures")
    print(f" Classes      : nonvpn={(y == 0).sum()}, vpn={(y == 1).sum()}")
    print(BAR)
    print(f"  ACCURACY  : {acc:.4f}  ({acc * 100:.2f}%)")
    print(f"  PRECISION : {prec:.4f}")
    print(f"  RECALL    : {rec:.4f}")
    print(f"  F1-SCORE  : {f1:.4f}")
    print(BAR)
    print(" Per-class report:")
    print(classification_report(y, pred, target_names=["nonvpn", "vpn"]))
    print(BAR)
    print(" Confusion matrix  [rows=true nonvpn/vpn, cols=pred nonvpn/vpn]:")
    print(f"  [{cm[0][0]:5d} {cm[0][1]:5d}]")
    print(f"  [{cm[1][0]:5d} {cm[1][1]:5d}]")
    print(BAR)
    print(" RESULT: model file loads, schema matches, metrics computed - OK")


if __name__ == "__main__":
    main()
