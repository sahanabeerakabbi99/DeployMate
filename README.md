\# DeployMate – Deployment \& Incident Management System



DeployMate is a MERN stack web application designed to manage software deployments and incidents through a centralized dashboard. It allows users to track deployment activities, manage incidents, and monitor application statistics.



\## Features



\### Authentication

\- User registration and login.

\- Secure password hashing.

\- JWT-based authentication.

\- Protected application routes.

\- Logout functionality.



\### Deployment Management

\- Create new deployment records.

\- View deployment details.

\- Update deployment information and status.

\- Delete deployments.

\- Search and filter deployments.



\### Incident Management

\- Create and manage incidents.

\- View incident details.

\- Update incident status and priority.

\- Delete incidents.

\- Associate incidents with deployments.



\### Dashboard

\- View deployment statistics.

\- Monitor incident statistics.

\- Access deployment and incident information from one place.



\### Error Handling and Validation

\- Backend request validation.

\- Centralized error handling.

\- Authentication and authorization checks.

\- User-specific data access.



\## Technologies Used



\*\*Frontend\*\*

\- React.js

\- Vite

\- JavaScript

\- HTML5

\- CSS3

\- Axios

\- React Router



\*\*Backend\*\*

\- Node.js

\- Express.js

\- MongoDB

\- Mongoose

\- JWT

\- bcryptjs



\*\*Development Tools\*\*

\- Visual Studio Code

\- Git

\- GitHub

\- npm



\## Project Structure



```text

DeployMate/

│

├── client/

│   ├── src/

│   │   ├── components/

│   │   ├── context/

│   │   ├── hooks/

│   │   ├── pages/

│   │   ├── services/

│   │   ├── styles/

│   │   └── utils/

│   ├── .env.example

│   └── package.json

│

├── server/

│   ├── src/

│   │   ├── config/

│   │   ├── controllers/

│   │   ├── middleware/

│   │   ├── models/

│   │   ├── routes/

│   │   └── utils/

│   ├── .env.example

│   └── package.json

│

├── .gitignore

└── README.md

```



\## Installation and Setup



\### 1. Clone the Repository



```bash

git clone https://github.com/sahanabeerakabbi99/DeployMate.git

cd DeployMate

```



\### 2. Install Backend Dependencies



```bash

cd server

npm install

```



Create a `.env` file inside the server folder using `.env.example` as a reference.



Configure the required environment variables:



```env

PORT=5000

NODE\_ENV=development

MONGO\_URI=

JWT\_SECRET=your\_secret\_key

JWT\_EXPIRES\_IN=1d

COOKIE\_NAME=deploymate\_token

CLIENT\_URL=http://localhost:5173

```



\### 3. Start the Backend



```bash

npm run dev

```



The backend runs at:



`http://localhost:5000`



\### 4. Install Frontend Dependencies



Open another terminal:



```bash

cd client

npm install

```



Create a `.env` file inside the client folder using `.env.example` as a reference.



Configure:



```env

VITE\_API\_URL=http://localhost:5000/api

```



\### 5. Start the Frontend



```bash

npm run dev

```



Open the application in your browser:



`http://localhost:5173`



\## Database Configuration



The application supports MongoDB through Mongoose.



When `MONGO\_URI` is configured, the application connects to the specified MongoDB database.



For local development, the application also supports a temporary in-memory MongoDB fallback when no MongoDB URI is provided. Data stored in this temporary database is lost when the backend restarts.



For persistent data storage, configure a MongoDB database and provide its connection string through `MONGO\_URI`.



\## Application Architecture



DeployMate follows a client-server architecture:



1\. React provides the user interface.

2\. Axios sends API requests to the Express backend.

3\. Express routes handle incoming requests.

4\. Middleware manages authentication, validation, and errors.

5\. Controllers implement application logic.

6\. Mongoose models manage database operations.



\## Testing



The application can be manually tested by:



\- Registering a new user.

\- Logging in and logging out.

\- Creating, viewing, updating, and deleting deployments.

\- Creating, viewing, updating, and deleting incidents.

\- Checking dashboard statistics.

\- Verifying protected routes and validation messages.



\## AI-Assisted Development



AI tools were used as development assistance during the project to help understand implementation approaches, troubleshoot errors, and improve code structure.



All generated or suggested code was reviewed and tested during development.



\## Code0 Development Experience



Document 3–5 actual Code0 activities here. For each activity, explain:



\- \*\*Task:\*\* What you asked Code0 to help with.

\- \*\*Code0 Assistance:\*\* What suggestions or support it provided.

\- \*\*Independent Verification:\*\* What you checked or tested yourself.

\- \*\*Outcome:\*\* What you achieved.



\*Add only activities you actually performed using Code0.\*



\## Future Enhancements



\- Integration with a persistent cloud database.

\- Deployment to a cloud hosting platform.

\- Real-time deployment monitoring.

\- Notifications for incident updates.

\- Role-based access control.



\## Author



\*\*Sahana Birakabbi\*\*



GitHub: https://github.com/sahanabeerakabbi99



\---



\*\*Project:\*\* DeployMate – Deployment \& Incident Management System



\*\*Built using:\*\* MongoDB, Express.js, React.js, and Node.js.

## Application Screenshots

### Login Page
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Deployments
![Deployments](screenshots/deployments.png)

### Incidents
![Incidents](screenshots/incidents.png)