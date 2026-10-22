import numpy as np
from sklearn.metrics import accuracy_score, balanced_accuracy_score, roc_auc_score, average_precision_score, precision_score, recall_score, f1_score, matthews_corrcoef, confusion_matrix, brier_score_loss

def evaluate(y, score):
    pred = (np.asarray(score) >= .5).astype(int)
    tn, fp, fn, tp = confusion_matrix(y, pred, labels=[0, 1]).ravel()
    return {'accuracy': float(accuracy_score(y, pred)),
            'balanced_accuracy': float(balanced_accuracy_score(y, pred)),
            'roc_auc': float(roc_auc_score(y, score)),
            'average_precision': float(average_precision_score(y, score)),
            'precision_survived': float(precision_score(y, pred, zero_division=0)),
            'recall_survived': float(recall_score(y, pred)),
            'recall_died': float(tn/(tn+fp)),
            'f1_survived': float(f1_score(y, pred, zero_division=0)),
            'mcc': float(matthews_corrcoef(y, pred)),
            'brier_score': float(brier_score_loss(y, score)),
            'confusion_matrix': [[int(tn), int(fp)], [int(fn), int(tp)]]}

def wilson_accuracy(correct, total):
    z=1.95996398454; p=correct/total; den=1+z*z/total
    center=(p+z*z/(2*total))/den
    half=z*np.sqrt(p*(1-p)/total+z*z/(4*total*total))/den
    return [float(center-half), float(center+half)]
