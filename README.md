# Modern FAQ Chatbot

A full-stack, AI-powered FAQ chatbot application built with React (Vite) and FastAPI. The chatbot leverages Natural Language Processing (TF-IDF vectorization and Cosine Similarity) to intelligently understand and route user questions to a predefined FAQ dataset.

![UI Preview](./preview.png)

## Features

- **Modern & Responsive UI**: Clean, engaging layout with animations and polished components.
- **Intelligent NLP FAQ Search**: Uses `scikit-learn` to calculate vector similarities answering accurately.
- **Dark/Light Mode**: Full theme switching support.
- **Voice Typing**: Built-in voice input functionality via Web Speech API.
- **Typing Indicators & Timestamps**: Enhances realism and chat user experience.
- **Dynamic Confidence Score**: Displays the NLP matching confidence rate.

## Tech Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, date-fns.
- **Backend**: Python, FastAPI, Uvicorn, Scikit-learn, Pydantic, NumPy.

---

## 🚀 Getting Started

Follow the steps below to setup both the backend and frontend locally.

### 1. Start the Backend API

Make sure you have Python 3.10+ installed on your machine.

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate

# Install the required dependencies
pip install -r requirements.txt

# Start the FastAPI server (runs on port 8000 by default)
python app.py
```

The API will be available at `http://localhost:8000`. You can also visit `http://localhost:8000/docs` to see the interactive API documentation.

### 2. Start the Frontend App

Open a new terminal session.

```bash
cd frontend

# Install necessary NPM dependencies
npm install

# Start the Vite development server
npm run dev
```

The app will be accessible at `http://localhost:5173`.

---

## FAQ Dataset

The chatbot comes with a predefined set of questions inside `backend/app.py`:

- What is AI?
- What is Machine Learning?
- What is Python?
- What is Deep Learning?
- Who created you?
- How do you work?

You can test by asking variations of these questions!

---

*This project was built as part of an AI internship submission request to demonstrate modern UI development and applied NLP processing.*
