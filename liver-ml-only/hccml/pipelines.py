from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, RobustScaler
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, ExtraTreesClassifier, GradientBoostingClassifier, HistGradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from .data import NUMERIC, CATEGORICAL, ALLOWED

def candidates():
    # Fixed candidate set, declared before looking at holdout performance.
    return {
        'dummy_baseline': DummyClassifier(strategy='prior'),
        'logistic_regression': LogisticRegression(C=0.1, class_weight='balanced', max_iter=5000, random_state=42),
        'random_forest': RandomForestClassifier(n_estimators=300, min_samples_leaf=4, max_features='sqrt', class_weight='balanced', random_state=42, n_jobs=1),
        'extra_trees': ExtraTreesClassifier(n_estimators=300, min_samples_leaf=4, class_weight='balanced', random_state=42, n_jobs=1),
        'gradient_boosting': GradientBoostingClassifier(n_estimators=100, learning_rate=0.05, max_depth=2, min_samples_leaf=5, random_state=42),
        'hist_gradient_boosting': HistGradientBoostingClassifier(max_iter=100, max_leaf_nodes=7, l2_regularization=1, random_state=42),
        'rbf_svm': SVC(C=1, class_weight='balanced', probability=True, random_state=42),
        'knn': KNeighborsClassifier(n_neighbors=9),
        'gaussian_naive_bayes': GaussianNB(),
    }

def pipeline(estimator):
    num = Pipeline([('impute', SimpleImputer(strategy='median', add_indicator=True)), ('scale', RobustScaler())])
    cat = Pipeline([('impute', SimpleImputer(strategy='most_frequent')),
                    ('encode', OneHotEncoder(categories=[ALLOWED[k] for k in CATEGORICAL], handle_unknown='error', sparse_output=False))])
    return Pipeline([('preprocess', ColumnTransformer([('numeric', num, NUMERIC), ('categorical', cat, CATEGORICAL)])), ('model', estimator)])
