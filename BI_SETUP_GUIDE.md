# Power BI / Tableau Setup Guide

## 1. Export Data
Go to the **Analytics** tab in the Fraud Detection Dashboard and click **Export CSV**.
The file will be saved at `Banking-Fraud-Detection-System/exports/analytics_export.csv`.

## 2. Power BI Connection
1. Open Power BI Desktop.
2. Click **Get Data** -> **Text/CSV**.
3. Select the `analytics_export.csv` file.
4. Click **Load**.

## 3. Recommended Visualizations
- **Fraud Heatmap**: Use `lat` and `long` fields with `is_fraud` as the legend.
- **Monthly Loss Trend**: Line chart with `trans_date_trans_time` (Month) and `amt` (filtered by `is_fraud=1`).
- **Category Risk**: Bar chart showing `category` by `is_fraud` count.
- **Top Merchants for Fraud**: Table showing `merchant` and `amt` where `is_fraud=1`.

## 4. Calculated Columns (Optional)
Create a `Fraud Probability Range` to group transactions by their risk score.
