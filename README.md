# Scrabble Game on AWS 🎮

An online Scrabble game built with **vanilla JavaScript** and **AWS serverless architecture**.

## 🚀 Features
- Drag-and-drop gameplay
- Real-time word validation using **AWS Lambda** + **S3 dictionary**
- Dynamic score calculation with board multipliers
- Score recording in **DynamoDB**
- Hosted on **AWS S3** with API Gateway for backend communication

## 🏗️ Architecture
- **Frontend**: HTML, CSS, JavaScript
- **Backend**: AWS Lambda (word validation, score recording)
- **Storage**: S3 (static hosting + dictionary), DynamoDB (player scores)
- **API Gateway**: Routing between frontend and Lambda

## 🔗 Demo
[▶️ Play Here](https://scrabblegame.s3.amazonaws.com/index.html)

## 📂 Code Structure
- `index.html`, `style.css`, `script.js` – frontend logic and UI
- `lambda-validationFunction.py` – Lambda for word validation
- `lambda-scoreRecording.py` – Lambda for score recording

## 🛠️ Deployment
Instructions for setting up S3 static hosting, API Gateway, and Lambda integration.

---

👩‍💻 **Developed by Cindy Xiao**