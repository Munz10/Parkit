# Parkit - Smart Parking Availability System

A full-stack parking availability application that uses **YOLOv5 computer vision** to detect empty/occupied parking spaces and displays real-time availability in a **React Native mobile app**.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              PARKIT SYSTEM                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐      ┌──────────────┐      ┌──────────────────────────┐  │
│  │   YOLOv5     │      │   Express    │      │   React Native App       │  │
│  │   Detection  │─────▶│   API        │◀─────│   (iOS/Android)          │  │
│  │   (Python)   │      │   (Node.js)  │      │                          │  │
│  └──────┬───────┘      └──────┬───────┘      └──────────────────────────┘  │
│         │                     │                                             │
│         │    ┌────────────────┴────────────────┐                           │
│         └───▶│         MongoDB Atlas           │                           │
│              │    (parkings collection)        │                           │
│              └─────────────────────────────────┘                           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **YOLOv5** processes parking lot images/video and detects `space-empty` / `space-occupied`
2. Detection results are written directly to **MongoDB Atlas** (`availableSlot` field)
3. **Express API** serves parking data from MongoDB to the mobile app
4. **React Native app** displays parking locations and real-time availability

---

## Project Structure

```
Parkit/
├── App/                          # React Native Mobile App
│   ├── src/
│   │   ├── config/api.js         # API configuration (change IP here)
│   │   ├── screens/              # App screens
│   │   ├── components/           # Reusable UI components
│   │   ├── consts/               # Constants & data
│   │   └── navigation/           # Navigation setup
│   ├── parkit/                   # Express.js Backend API
│   │   ├── src/
│   │   │   ├── server/index.js   # Server entry point
│   │   │   ├── routes.js         # API routes
│   │   │   └── models/           # Mongoose models
│   │   └── package.json
│   ├── amplify/                  # AWS Amplify (Cognito Auth)
│   └── package.json
│
├── yolov5/                       # YOLOv5 Parking Detection
│   ├── detect_edit.py            # Custom detection script
│   ├── dbcon.py                  # MongoDB connector
│   ├── PT_files/                 # Trained model weights
│   ├── data/data.yaml            # Dataset config
│   └── requirements.txt
│
└── README.md
```

---

## Prerequisites

- **Node.js** >= 14.x
- **Python** >= 3.7
- **React Native CLI** (not Expo)
- **Android Studio** / **Xcode** (for mobile development)
- **MongoDB Atlas** account (or local MongoDB)
- **AWS Account** (for Cognito authentication)

---

## Setup Instructions

### 1. Clone & Install

```bash
git clone <repository-url>
cd Parkit
```

### 2. Backend API Setup

```bash
cd App/parkit
npm install
```

Create a `.env` file:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/test
PORT=3001
NODE_ENV=development
```

Start the server:
```bash
npm run dev
```

The API will be available at `http://localhost:3001`

### 3. React Native App Setup

```bash
cd App
npm install
```

**Configure API URL:**
`src/aws-exports.js` is not in the repository. Generate it with the Amplify CLI (`amplify pull`) before running the app.

Edit `src/config/api.js` and set your machine's LAN IP:
```javascript
const API_HOST = 'YOUR_MACHINE_IP';  // e.g., '192.168.1.100'
```

**Run on Android:**
```bash
npm run android
```

**Run on iOS (Mac only):**
```bash
cd ios && pod install && cd ..
npm run ios
```

### 4. YOLOv5 Setup

```bash
cd yolov5
pip install -r requirements.txt
```

Create a `.env` file:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/test
```

Run detection:
```bash
python detect_edit.py --weights PT_files/best.pt --source <image_or_video>
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/parkings` | List all parking locations |
| GET | `/api/parking/:id` | Get parking details by ID |
| POST | `/api/parking` | Create new parking location |
| PATCH | `/api/parking/:id` | Update parking (e.g., availableSlot) |
| DELETE | `/api/parking/:id` | Delete parking location |

---

## Mobile App Screens

| Screen | Description |
|--------|-------------|
| OnBoardScreen | Welcome/splash screen |
| SignIn/SignUp | AWS Cognito authentication |
| ConfirmEmail | Email verification |
| ForgotPassword | Password reset flow |
| HomeScreen | List of parking locations |
| DetailsScreen | Parking details + **real-time availability** |
| Map | External maps navigation |
| HMap | 2D parking layout view |
| AccountScreen | User profile & logout |
| Favourite | Saved parking locations |

---

## YOLOv5 Model

The model is trained to detect two classes:
- `space-empty` - Available parking spot
- `space-occupied` - Occupied parking spot

### Trained Weights

The weights are not in the repository (`*.pt` is gitignored). Get them from the project team and put them in `yolov5/PT_files/`:
- `best.pt` - Primary model
- `best1.pt` - `best4.pt` - Alternative/backup models

### Running Inference

```bash
# Single image
python detect_edit.py --weights PT_files/best.pt --source data/images/img1.jpg

# Webcam (real-time)
python detect_edit.py --weights PT_files/best.pt --source 0

# Video file
python detect_edit.py --weights PT_files/best.pt --source parking_video.mp4
```

Detection results automatically update MongoDB → reflected in mobile app.

---

## Environment Variables

### Backend API (`App/parkit/.env`)
```env
MONGODB_URI=mongodb+srv://...
PORT=3001
NODE_ENV=development
```

### YOLOv5 (`yolov5/.env`)
```env
MONGODB_URI=mongodb+srv://...
```

### Mobile App (`App/src/config/api.js`)
```javascript
const API_HOST = 'YOUR_LAN_IP';
const API_PORT = '3001';
```

---

## Authentication

The app uses **AWS Amplify** with **Amazon Cognito** for user authentication:
- Email/password sign-up with email verification
- Password reset via email
- Session management

AWS config is in `App/amplify/` and `App/src/aws-exports.js`.

---

## Development

### Running All Services Locally

1. **Terminal 1 - Backend API:**
   ```bash
   cd App/parkit && npm run dev
   ```

2. **Terminal 2 - Metro Bundler:**
   ```bash
   cd App && npm start
   ```

3. **Terminal 3 - Android/iOS:**
   ```bash
   cd App && npm run android
   ```

4. **Terminal 4 - YOLOv5 (optional):**
   ```bash
   cd yolov5 && python detect_edit.py --weights PT_files/best.pt --source 0
   ```

---

## Troubleshooting

### "Network Error" in mobile app
- Ensure backend API is running on port 3001
- Update `API_HOST` in `App/src/config/api.js` to your machine's LAN IP
- Check firewall allows connections on port 3001

### MongoDB connection issues
- Verify MongoDB Atlas IP whitelist includes your IP
- Check credentials in `.env` file

### YOLOv5 not updating database
- Verify `.env` file exists with correct `MONGODB_URI`
- Check MongoDB Atlas connection string

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| Mobile App | React Native 0.65 |
| Navigation | React Navigation 6 |
| Auth | AWS Amplify + Cognito |
| Backend | Express.js + Mongoose |
| Database | MongoDB Atlas |
| ML/CV | YOLOv5 (PyTorch) |
| Maps | react-native-maps |

---

## License

ISC

---

## Contributors

University of Westminster - Parkit Project Team

