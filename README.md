# Voice of Hope: An End-to-End Data Platform for Parkinson's Disease Telemonitoring Using Microsoft Fabric

> *Transforming voice biomarkers into clinical insights through modern data engineering and machine learning.*

---

## Overview

Parkinson's Disease (PD) is a progressive neurological disorder where tracking symptom severity over time is critical for patient care. Traditional assessments require frequent in-person clinical visits, a burden for patients and healthcare systems alike.

This project delivers an end-to-end data analytics solution built on **Microsoft Fabric** that predicts Parkinson's disease progression using voice recordings, enabling remote patient monitoring at scale. Using the **Parkinson's Telemonitoring dataset** containing 5,875 voice recordings from 42 patients, the project demonstrates how modern data roles collaborate to transform raw telemonitoring data into actionable clinical insights.

---

## Architecture

The solution follows a **Medallion Architecture** (Bronze → Silver → Gold), implementing a robust ETL pipeline within Microsoft Fabric:

```
Raw Voice Data (CSV)
        │
        ▼
  ┌─────────────┐
  │   BRONZE    │  Raw ingestion — unprocessed voice recordings
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │   SILVER    │  Cleaned, validated & enriched data
  └──────┬──────┘
         │
         ▼
  ┌─────────────┐
  │    GOLD     │  Aggregated, ML-ready features & predictions
  └──────┬──────┘
         │
         ▼
  Power BI Dashboard  ←→  FastAPI Prediction Server
```

---

## Project Structure

```
parkinsons-disease-telemonitoring/
│
├── Notebook/
│   └── Parkinson_Disease.ipynb       # EDA, feature engineering & ML modelling
│
├── Power BI Report/
│   └── parkinsons_dashboard.pbix     # Interactive clinical insights dashboard
│
├── Application/
│   ├── Server/                       # FastAPI prediction server
│   └── Web/                          # Frontend web application
│
└── Assets/
    ├── PPT/                          # Project presentation slides
    └── Video/                        # Demo walkthrough video
```

---

## Dataset

| Property | Detail |
|---|---|
| **Source** | [UCI Parkinson's Telemonitoring Dataset](https://archive.ics.uci.edu/ml/datasets/Parkinsons+Telemonitoring) |
| **Patients** | 42 individuals with early-stage Parkinson's Disease |
| **Recordings** | 5,875 voice samples |
| **Target** | `total_UPDRS` — Unified Parkinson's Disease Rating Scale score |
| **Features** | 22 biomedical voice measurements |


## Methodology

### 1. Exploratory Data Analysis
- Target variable distribution analysis (histogram, box plot, Q-Q plot)
- Gender and age stratification of UPDRS scores
- Voice feature distribution profiling across all 16 acoustic measures
- Correlation analysis between features and Total UPDRS

### 2. Feature Engineering
- **Time-based features**: Converted `test_time` to weeks to capture linear disease progression
- **Non-linear age**: `age_squared` to capture non-linear age effects
- **Composite voice scores**: Aggregated `jitter_composite` and `shimmer_composite` from individual jitter/shimmer sub-measures

### 3. Model Development

A **patient-aware train/test split** was used — patients were stratified by UPDRS quartile to ensure all severity levels were represented in both sets, preventing data leakage across recordings from the same patient.

**Nested Cross-Validation** with `GroupKFold` (5 outer, 3 inner folds) was applied to fairly evaluate five regression models:


### 4. Final Model: Lasso Regression

Lasso was selected for its strong cross-validated performance and interpretability — its L1 penalty drives sparse feature selection, aligning with clinical needs for explainable predictions.

```python
Pipeline([
    ('scaler', StandardScaler()),
    ('model', Lasso())
])
```

Final model trained on the full training set via `GridSearchCV` with `GroupKFold` inner cross-validation.

### 5. Explainability with SHAP

SHAP values were computed to explain individual predictions:
- **Waterfall plots** — contribution of each feature for a single patient prediction
- **Bar plots** — global feature importance ranked by mean absolute SHAP value

---


## Tech Stack

| Layer | Technology |
|---|---|
| **Cloud Platform** | Microsoft Azure / Microsoft Fabric |
| **Data Pipeline** | Microsoft Fabric Lakehouse (Medallion Architecture) |
| **Data Processing** | PySpark, Pandas, NumPy |
| **Machine Learning** | Scikit-Learn (Ridge, Lasso, ElasticNet, Random Forest, Gradient Boosting) |
| **Explainability** | SHAP |
| **Visualisation** | Power BI (with DAX), Matplotlib, Seaborn |
| **API Server** | FastAPI |
| **Version Control** | Git / GitHub |

---

## Getting Started

### Prerequisites

```bash
pip install pandas numpy matplotlib seaborn scipy scikit-learn shap
```

### Run the Notebook

```bash
git clone https://github.com/Nii-Okai/Parkinsons-Disease-Telemonitoring.git
cd parkinsons-disease-telemonitoring/Notebook
jupyter notebook Parkinson_Disease.ipynb
```

### Run the FastAPI Server

```bash
cd Application/Server
pip install fastapi uvicorn
uvicorn main:app --reload
```

---

## License

This project uses the [UCI Parkinson's Telemonitoring Dataset](https://archive.ics.uci.edu/ml/datasets/Parkinsons+Telemonitoring), which is publicly available for research purposes.

---

## Author

**Isaac Okai**  
[LinkedIn](https://www.linkedin.com/in/isaac-nii-ayitey-okai-87942476/) · [GitHub](https://github.com/Nii-Okai) 

---
