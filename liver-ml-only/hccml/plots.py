import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from sklearn.metrics import ConfusionMatrixDisplay, RocCurveDisplay, PrecisionRecallDisplay
from .data import ROOT

def make_plots(table,y,score,name):
    out=ROOT/'results'
    fig,axes=plt.subplots(1,2,figsize=(12,5))
    t=table.sort_values('mean_fold_auc')
    axes[0].barh(t.model,t.mean_fold_auc,color='#167d9a')
    axes[0].axvline(.5,color='gray',linestyle='--'); axes[0].set_xlim(0,1)
    axes[0].set_title('Development mean fold ROC-AUC')
    axes[1].barh(t.model,t.accuracy,color='#239c79'); axes[1].set_xlim(0,1)
    axes[1].set_title('Development pooled OOF accuracy')
    fig.suptitle('Fixed five-fold comparison — development data only')
    fig.tight_layout(); fig.savefig(out/'cv_comparison.png',dpi=170); plt.close(fig)
    fig,axes=plt.subplots(1,3,figsize=(15,4.5))
    ConfusionMatrixDisplay.from_predictions(y,(score>=.5).astype(int),labels=[0,1],display_labels=['Died','Survived'],ax=axes[0],colorbar=False,cmap='Blues')
    RocCurveDisplay.from_predictions(y,score,ax=axes[1],name=name)
    axes[1].plot([0,1],[0,1],'--',color='gray')
    PrecisionRecallDisplay.from_predictions(y,score,ax=axes[2],name=name)
    fig.suptitle('Reserved holdout — selected model, 33 records; internal evaluation')
    fig.tight_layout();fig.savefig(out/'holdout_evaluation.png',dpi=170);plt.close(fig)
