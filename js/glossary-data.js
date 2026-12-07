/* Shared glossary definitions used for site-wide term tooltips and Resources page */
window.GLOSSARY_TERMS = {
  'churn': {
    term: 'Churn',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'When a customer stops using a service or cancels their subscription. At ConnectTel, losing a customer costs about ₹6,000 a year.'
  },
  'accuracy': {
    term: 'Accuracy',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'The share of all predictions that are correct: (TP + TN) divided by total cases. Misleading when one class is rare.'
  },
  'training-set': {
    term: 'Training set',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'The study material the model learns from (often 60% of data). The model sees both the features and the true answers.'
  },
  'validation-set': {
    term: 'Validation set',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Practice tests used during development to compare models and tune settings. Checked many times before locking the model.'
  },
  'test-set': {
    term: 'Test set',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'The final exam kept locked away until the very end. Used once to report an honest score on unseen customers.'
  },
  'stratified-split': {
    term: 'Stratified split',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'A data split that keeps the same class mix (such as 5% churners) in training, validation and test sets.'
  },
  'data-leakage': {
    term: 'Data leakage',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Information that would not be available at prediction time, such as a cancellation request date, sneaking into training.'
  },
  'cross-validation': {
    term: 'K-fold cross-validation',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Splitting training data into k equal folds, training on k - 1 folds and scoring on the remaining fold, repeated k times for a steadier estimate.'
  },
  'mae': {
    term: 'MAE (Mean Absolute Error)',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'The average size of prediction misses in the target unit (such as ₹2,750 per customer). Easy to explain to business managers.'
  },
  'rmse': {
    term: 'RMSE (Root Mean Squared Error)',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Square root of the average squared error. Back in the target unit, while penalising large misses more heavily than MAE.'
  },
  'r-squared': {
    term: 'R-squared (R²)',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Share of variation in the target explained by the model. 1 is perfect; 0 is no better than predicting the average.'
  },
  'confusion-matrix': {
    term: 'Confusion matrix',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'A 2 by 2 table counting True Positives, False Negatives (misses), False Positives (false alarms) and True Negatives.'
  },
  'precision': {
    term: 'Precision',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Of the customers flagged as churners, the share who truly churn: TP divided by (TP + FP). Watch it when false alarms are costly.'
  },
  'recall': {
    term: 'Recall',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Of all real churners, the share the model caught: TP divided by (TP + FN). Watch it when misses are costly.'
  },
  'f1-score': {
    term: 'F1 score',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'The harmonic mean of precision and recall: 2PR divided by (P + R). Balances both metrics in one number.'
  },
  'decision-threshold': {
    term: 'Decision threshold',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'The probability cut-off above which a model flags a customer as likely to churn. Lowering it raises recall and lowers precision.'
  },
  'roc-auc': {
    term: 'ROC-AUC',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Area under the Receiver Operating Characteristic curve (0.5 = random, 1.0 = perfect). Measures how well a model ranks risk across all thresholds.'
  },
  'pr-auc': {
    term: 'PR-AUC',
    category: 'Evaluation',
    tagClass: 'tag--eval',
    def: 'Area under the Precision-Recall curve. Preferred over ROC-AUC when the positive class is very rare.'
  },
  'underfitting': {
    term: 'Underfitting',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'When a model is too simple to capture the real pattern, giving low scores on both training and validation data.'
  },
  'overfitting': {
    term: 'Overfitting',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'When a model memorises training noise, scoring very high on training data but much lower on unseen validation data.'
  },
  'validation-curve': {
    term: 'Validation curve',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'A plot comparing training and validation scores as one hyperparameter changes, showing the sweet spot before overfitting begins.'
  },
  'hyperparameter': {
    term: 'Hyperparameter',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'A setting chosen by the practitioner before training (such as tree depth or k in K-Means), unlike parameters learned from data.'
  },
  'grid-search': {
    term: 'Grid search',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'Tries every combination of listed hyperparameter values using cross-validation. Thorough, but slow as settings grow.'
  },
  'random-search': {
    term: 'Random search',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'Tries a fixed number of random hyperparameter combinations. Explores more distinct values per setting and often finds strong models faster.'
  },
  'regularisation': {
    term: 'Regularisation',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'Adding a complexity penalty to the model error (such as L1 Lasso or L2 Ridge) so the model prefers simpler patterns that generalise.'
  },
  'class-imbalance': {
    term: 'Class imbalance',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'When one class (such as 5% churners) is much rarer than the other. Handled with class weights, SMOTE, undersampling or threshold tuning.'
  },
  'smote': {
    term: 'SMOTE',
    category: 'Optimisation',
    tagClass: 'tag--opt',
    def: 'Synthetic Minority Oversampling Technique. Creates synthetic examples of the rare class inside the training set only.'
  },
  'xai': {
    term: 'Explainable AI (XAI)',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'Methods that show why a model makes its predictions in terms people can check, trust, debug and act on.'
  },
  'glass-box': {
    term: 'Glass-box model',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'A model whose rules or weights can be read directly, such as logistic regression or a shallow decision tree.'
  },
  'black-box': {
    term: 'Black-box model',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'A complex model (random forest, gradient boosting, neural network) that needs explanation tools like SHAP or PDP to interpret.'
  },
  'global-explanation': {
    term: 'Global explanation',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'Describes what drives the model as a whole across all customers, using tools such as permutation importance and PDP.'
  },
  'local-explanation': {
    term: 'Local explanation',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'Explains a single prediction for one specific customer (such as why Priya is flagged), using SHAP, LIME or counterfactuals.'
  },
  'permutation-importance': {
    term: 'Permutation importance',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'Shuffles one feature at a time on validation data and measures the drop in score. Bigger drops mean stronger reliance.'
  },
  'pdp': {
    term: 'Partial Dependence Plot (PDP)',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'Shows how the average predicted risk changes as one feature varies while all other features stay as they are.'
  },
  'shap': {
    term: 'SHAP',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'SHapley Additive exPlanations. Splits one prediction into each feature push, up or down, from the average customer base value.'
  },
  'counterfactual': {
    term: 'Counterfactual',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'A what-if explanation showing the smallest change to a customer profile that would flip the model decision.'
  },
  'lime': {
    term: 'LIME',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'Local Interpretable Model-agnostic Explanations. Fits a simple local model around small variations of one customer.'
  },
  'shortcut-learning': {
    term: 'Shortcut learning',
    category: 'Explainable AI',
    tagClass: 'tag--xai',
    def: 'When a model achieves high accuracy using the wrong clue, such as detecting snow in the background instead of a wolf.'
  },
  'unsupervised-learning': {
    term: 'Unsupervised learning',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'Finding natural groups or patterns in data that has no labels or answer key attached.'
  },
  'customer-segmentation': {
    term: 'Customer segmentation',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'Splitting customers into groups that behave alike so each group receives the right product, price and message.'
  },
  'kmeans': {
    term: 'K-Means',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'A clustering algorithm that forms k groups around centroids by repeating Assign and Update until group membership stops changing.'
  },
  'centroid': {
    term: 'Centroid',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'The centre point of a cluster, calculated as the average of every member in that group.'
  },
  'euclidean-distance': {
    term: 'Euclidean distance',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'The straight-line distance between two points: square root of the sum of squared differences across features.'
  },
  'feature-scaling': {
    term: 'Feature scaling',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'Putting every feature on a comparable scale (such as z-scores with StandardScaler) so large rupee values do not swamp months or GB.'
  },
  'inertia': {
    term: 'Inertia',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'Total squared distance from each customer to its assigned centroid. Plotted across k values in the elbow method.'
  },
  'silhouette-score': {
    term: 'Silhouette score',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'A score from -1 to 1 measuring how well each point fits its own cluster compared with neighbouring clusters. Higher is better.'
  },
  'rfm': {
    term: 'RFM analysis',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'Describes retail customers by Recency (days since last purchase), Frequency (purchase count) and Monetary (total spend in rupees).'
  },
  'hierarchical': {
    term: 'Hierarchical clustering',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'Merges the closest points or groups step by step into a tree (dendrogram) so you can choose clusters at any level.'
  },
  'gaussian-mixture': {
    term: 'Gaussian Mixture Model',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'A soft clustering algorithm that assigns each customer a probability of belonging to overlapping groups.'
  },
  'apriori': {
    term: 'Apriori',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'An association-rule algorithm that discovers items frequently bought together, commonly used for market basket analysis.'
  },
  'pca': {
    term: 'PCA (Principal Component Analysis)',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'A dimensionality-reduction method that compresses many correlated features into a few summary axes for plotting or modelling.'
  },
  'dbscan': {
    term: 'DBSCAN',
    category: 'Segmentation',
    tagClass: 'tag--seg',
    def: 'A density-based clustering algorithm that finds oddly shaped dense regions and leaves outliers ungrouped.'
  }
};
