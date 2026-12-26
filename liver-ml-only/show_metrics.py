import json
import pandas as pd
from hccml.data import ROOT

if __name__=='__main__':
    print((ROOT/'results/RESULTS.md').read_text(encoding='utf-8'))
    df=pd.read_csv(ROOT/'results/cv_comparison.csv')
    print('\nALL CANDIDATES: development CV only; rates 0-1\n')
    print(df[['model','accuracy','balanced_accuracy','mean_fold_auc','roc_auc','f1_survived']].round(4).to_string(index=False))
