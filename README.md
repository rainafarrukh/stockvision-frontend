# StockVision Frontend

StockVision is a web app that helps people make sense of the US stock market. For every S&P 500 stock it predicts where the price is likely to go over the next day to four weeks, explains each prediction in plain words, ranks every stock by how likely it is to beat the market over the next year, and tracks the news mood for each company.

This repository is the React frontend. It needs the StockVision backend (the **stockvision-backend** repository) running, which serves the data, the models and the accounts.

> StockVision supports your decisions. It is not financial advice.

## Pages

| Page | What it shows |
|---|---|
| Home | What StockVision does, with links to sign up or log in |
| Sign up, log in | Email and password (the email format is checked), Google sign-in, and forgot password with a reset link |
| Dashboard | S&P 500 and NASDAQ, top gainers and losers, the top of the 1-year ranking, the latest news and its mood, and how many stocks lean up or down over the next week |
| Markets | Today's signal for every stock for any time frame (1 day to 4 weeks), with the expected change, likely range and confidence, filters by signal, and search |
| Stock | One page per stock with two tabs. **Overview**: price chart (1W, 1M, 3M, 1Y) with moving averages, volume, key stats and technical indicators. **Predictions & why**: every time frame's forecast and likely range, a chart of all of them, the SHAP reasons, a comparison of XGBoost, LSTM, their average and stacking, the 1-year rank, and how the stock's past predictions turned out. Any US stock can be searched |
| News & Sentiment | Real articles with their mood score, filters by mood, time and stock, and totals for each mood |
| 1-Year Ranking | Every S&P 500 stock, best first, with its expected result against the market and likely range. Click a stock to see why it is ranked there |
| Compare | 2 to 4 stocks side by side: one price chart and a table of key numbers, signals and ranks |
| Profile | My Stocks (your own list with price, next week's signal and 1-year rank) and a settings menu to edit your username, change your password, sign out or delete your account |

A ticker tape along the top shows the S&P 500, NASDAQ and ten large stocks.

## Tech stack

React 19 (Create React App), Recharts for charts, and Google Identity Services for Google sign-in. All data comes from the backend's API.

## Setup

You need [Node.js](https://nodejs.org) (version 18 or newer) and the backend running at `http://localhost:8000`.

```bash
cd stockvision-frontend
npm install
npm start
```

The app opens at `http://localhost:3000`.

The backend's `.env` must have `FRONTEND_URL=http://localhost:3000`, and its `GOOGLE_CLIENT_ID` must match the one in `src/api.js`. In Google Cloud Console, `http://localhost:3000` must be listed as an authorised JavaScript origin for Google sign-in to work.

## Project structure

```
src/
  api.js              backend address, Google client ID, and the helper every page uses to call the API
  App.jsx             page switching, login state and the shared styles
  components/         navbar, ticker tape, Google button, risk disclaimer
  pages/              one file per page (Dashboard, Markets, Stock, StockDetail, Predictions,
                      NewsFeed, Ranking, Compare, UserProfile, Login, Signup, ResetPassword, HomePage)
```

## Building for production

```bash
npm run build
```

This makes an optimised copy of the app in the `build` folder, ready to be hosted. Change `API` in `src/api.js` to the backend's online address first.
