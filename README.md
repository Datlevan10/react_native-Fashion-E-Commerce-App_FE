# Fashion E-Commerce App

React Native 0.81.4 and Expo 54 frontend for iOS and Android.

The app uses `EXPO_PUBLIC_API_URL` as its Laravel API origin (omit `/api/v1`).
Copy `.env.example` and provide an environment-specific URL before running a
local build. See `docs/FRONTEND_AUDIT.md` for frontend behavior, backend
contract assumptions, and release checks.

## Project introduction

This JavaScript app uses React Native and Expo and supports iOS and Android.

## Illustration image for the project

![1](https://github.com/user-attachments/assets/1663d0de-ae76-4a92-b27a-cba13c18701e)
![2](https://github.com/user-attachments/assets/dd0ae873-a515-42ec-a462-7a1db900e0e4)
![3](https://github.com/user-attachments/assets/7c67cd6e-ecda-4c36-b3a8-0683e0dd409c)
![4](https://github.com/user-attachments/assets/daab0896-e832-44a3-83fb-8feb4b65d0c0)
![5](https://github.com/user-attachments/assets/f5743fe7-df0b-4244-9349-096f2d82a61a)

Run `npm install`, then `npm start` to open Expo. Quality checks are available
through `npm test`, `npm run lint`, `npm run format:check`, and
`npm run typecheck`.
