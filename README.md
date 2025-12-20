# Smart Event Registration System

A comprehensive full-stack event management and registration platform built with **Spring Boot** and **React**. Features role-based access control, QR code check-in, real-time analytics, location-based event discovery, and modern UI/UX.

![Tech Stack](https://img.shields.io/badge/Spring%20Boot-3.5.6-brightgreen) ![React](https://img.shields.io/badge/React-18-blue) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12+-blue) ![License](https://img.shields.io/badge/License-Educational-lightgrey)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Architecture](#-architecture)
- [API Documentation](#-api-documentation)
- [Authentication & Authorization](#-authentication--authorization)
- [Key Features](#-key-features)
- [Database Schema](#-database-schema)
- [Deployment](#-deployment)
- [Testing](#-testing)
- [Contributing](#-contributing)

## ✨ Features

### Core Functionality
- ✅ **Event Management** - Create, edit, and manage events with rich details
- ✅ **User Registration** - Secure registration with email verification and 2FA
- ✅ **Event Registration** - Attendees can register for events with payment support
- ✅ **QR Code Check-in** - One-time use QR codes for secure attendance tracking
- ✅ **Analytics Dashboard** - Track page views, conversions, sales, and metrics
- ✅ **Global Search** - Eventbrite-style search with real-time suggestions
- ✅ **Location-Based Discovery** - Browse events by Rwandan administrative divisions
- ✅ **Role-Based Access Control** - Multiple user roles with granular permissions

### Advanced Features
- 🔐 **OAuth2 Integration** - Google sign-in support
- 🔒 **Two-Factor Authentication** - Google Authenticator and Email OTP
- 🔑 **Password Reset** - Secure password recovery via email
- ⭐ **Event Favorites** - Save and manage favorite events
- 🔔 **Notifications** - In-app notification system
- 🤖 **AI Assistant** - Chat-based AI support
- 📤 **File Uploads** - Event image uploads with preview
- 📱 **Responsive Design** - Mobile-friendly UI with modern design

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Java** | 17+ | Programming language |
| **Spring Boot** | 3.5.6 | Framework |
| **Spring Data JPA** | - | Database abstraction |
| **Spring Security** | - | Authentication & authorization |
| **PostgreSQL** | 12+ | Primary database |
| **H2** | - | Testing database |
| **JWT** | - | Token-based authentication |
| **MapStruct** | - | DTO mapping |
| **ZXing** | - | QR code generation |
| **Maven** | 3.6+ | Dependency management |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18 | UI framework |
| **Vite** | - | Build tool |
| **React Router** | 6 | Navigation |
| **React Query** | 5 | Data fetching & caching |
| **Axios** | 1 | HTTP client |
| **Radix UI** | 1 | Component library |
| **Tailwind CSS** | 3 | Styling |
| **Recharts** | 2 | Data visualization |

## 📁 Project Structure

```
smarteventregistration/
├── backend/                          # Spring Boot Backend
│   ├── src/
│   │   ├── main/java/com/example/smarteventregistration/
│   │   │   ├── controller/          # REST API controllers
│   │   │   ├── service/             # Business logic layer
│   │   │   ├── repository/          # Data access layer (JPA)
│   │   │   ├── entity/              # JPA entities
│   │   │   ├── dto/                 # Data Transfer Objects
│   │   │   ├── mapper/              # MapStruct mappers
│   │   │   ├── security/            # Security configuration
│   │   │   ├── exception/           # Exception handling
│   │   │   └── component/           # Components (DataSeeder)
│   │   └── resources/
│   │       └── application.properties
│   └── pom.xml
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── pages/                   # Page components
│   │   │   ├── dashboards/          # Dashboard pages
│   │   │   ├── Home.jsx
│   │   │   ├── EventDetails.jsx
│   │   │   └── ...
│   │   ├── components/              # Reusable components
│   │   │   ├── common/             # Common components
│   │   │   ├── layout/             # Layout components
│   │   │   └── ui/                 # UI primitives
│   │   ├── services/                # API service layer
│   │   ├── context/                 # React Context providers
│   │   ├── hooks/                   # Custom React hooks
│   │   └── lib/                     # Utilities
│   ├── package.json
│   └── vite.config.js
│
└── README.md                         # This file
```

## 🚀 Getting Started

### Prerequisites

- **Java 17+** - [Download](https://adoptium.net/)
- **Node.js 18+** - [Download](https://nodejs.org/)
- **PostgreSQL 12+** - [Download](https://www.postgresql.org/download/)
- **Maven 3.6+** - [Download](https://maven.apache.org/)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smarteventregistration
   ```

2. **Configure Database**
   ```sql
   CREATE DATABASE smarteventregistration;
   ```

3. **Update Configuration**
   Edit `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/smarteventregistration
   spring.datasource.username=postgres
   spring.datasource.password=your_password
   ```

4. **Run Backend**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Backend API will be available at `http://localhost:8080`

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```
   Frontend will be available at `http://localhost:5173`

### Quick Start (Both Services)

```bash
# Terminal 1 - Backend
cd backend && mvn spring-boot:run

# Terminal 2 - Frontend
cd frontend && npm run dev
```

## 🏗️ Architecture

### System Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   React     │  HTTP   │  Spring     │   JDBC  │ PostgreSQL  │
│  Frontend   │ ──────> │   Boot      │ ──────> │  Database   │
│  (Port 5173)│         │ (Port 8080) │         │  (Port 5432)│
└─────────────┘         └─────────────┘         └─────────────┘
       │                       │
       │                       │
       └─── JWT Token ─────────┘
```

### Application Layers

**Backend:**
- **Controller Layer** - REST API endpoints
- **Service Layer** - Business logic
- **Repository Layer** - Data access
- **Entity Layer** - Domain models

**Frontend:**
- **Pages** - Route components
- **Components** - Reusable UI components
- **Services** - API communication
- **Context** - Global state management

## 📡 API Documentation

### Base URL
```
http://localhost:8080/api
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login | No |
| GET | `/api/auth/verify-email` | Verify email | No |
| POST | `/api/auth/2fa/init` | Initialize 2FA | No |
| POST | `/api/auth/2fa/verify` | Verify 2FA code | No |
| POST | `/api/auth/forgot-password` | Request password reset | No |
| POST | `/api/auth/reset-password` | Reset password | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Event Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/events` | Get all events | Yes |
| GET | `/api/events/{id}` | Get event by ID | No (public) |
| POST | `/api/events` | Create event | Organizer+ |
| PUT | `/api/events/{id}` | Update event | Organizer+ |
| DELETE | `/api/events/{id}` | Delete event | Organizer+ |
| GET | `/api/events/search/available` | Get available events | No (public) |
| GET | `/api/events/recommendations/trending` | Get trending events | No (public) |

### Registration Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/registrations` | Register for event | Yes |
| GET | `/api/registrations` | Get all registrations | Yes |
| GET | `/api/registrations/{id}` | Get registration by ID | Yes |
| POST | `/api/registrations/{id}/qr/issue` | Issue QR code | Yes |
| GET | `/api/registrations/{id}/qr.png` | Download QR image | Yes |
| POST | `/api/registrations/{id}/check-in` | Check in attendee | Scanner+ |
| GET | `/api/registrations/validate/hash/{hash}` | Validate QR hash | No (public) |

### Search Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/search/global?query={query}` | Global search | No (public) |

## 🔐 Authentication & Authorization

### Authentication Methods

1. **Email/Password with JWT**
   - Secure password hashing (BCrypt)
   - JWT token-based authentication
   - Token expiration handling

2. **OAuth2 (Google)**
   - Google sign-in integration
   - Automatic account creation

3. **Two-Factor Authentication (2FA)**
   - Google Authenticator support
   - Email OTP support
   - Optional for enhanced security

### User Roles

| Role | Permissions |
|------|-------------|
| **ATTENDEE** | Register for events, view tickets, manage profile |
| **EVENT_ORGANIZER** | Create/manage events, view analytics, manage registrations |
| **ORG_ADMIN** | All organizer permissions + organization management |
| **SYSTEM_ADMIN** | Full system access, user management, system settings |
| **SCANNER_OPERATOR** | Check-in attendees, validate QR codes |

### Security Features

- ✅ JWT token-based authentication
- ✅ Password encryption (BCrypt)
- ✅ Role-based access control (RBAC)
- ✅ CORS configuration
- ✅ Input validation
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ Secure file uploads

## 🎯 Key Features

### 1. Event Management

**Create Events:**
- Rich event details (title, description, images)
- Date/time scheduling
- Location selection
- Capacity management
- Pricing (free or paid)
- Registration deadlines

**Event Discovery:**
- Global search with real-time suggestions
- Category filtering
- Location-based filtering
- Trending events
- Personalized recommendations

### 2. Registration System

**Registration Flow:**
1. User browses events
2. Clicks "Get Tickets"
3. Goes to checkout page
4. Completes registration
5. Receives confirmation email
6. Gets QR code for check-in

**Features:**
- One registration per user per event
- Capacity checking
- Payment support (for paid events)
- Registration confirmation
- QR code generation

### 3. QR Code Check-in

**QR Code System:**
- Hash-based QR codes
- One-time use validation
- Secure check-in process
- QR image generation
- Scanner interface

**Check-in Methods:**
- QR code scanning (camera)
- Manual QR hash entry
- Prevents duplicate check-ins

### 4. Analytics Dashboard

**Metrics Tracked:**
- Page views
- Conversion rates
- Sales revenue
- Tickets sold
- Attendee geography
- Sales by source

**Visualizations:**
- Bar charts
- Line charts
- Pie charts
- Area charts
- Progress indicators

### 5. Location System

**Rwandan Administrative Structure:**
- Single-table hierarchy
- Province → District → Sector → Cell → Village
- Location-based queries
- Location-based filtering

### 6. Search System

**Global Search:**
- Search across events and people
- Real-time suggestions
- Keyword highlighting
- Debounced input
- Eventbrite-style UI

## 🗄️ Database Schema

### Key Entities

**Person** - User accounts
- id, firstName, lastName, email, password, role, location

**Organizer** - Event organizers
- id, name, description, person (One-to-One)

**Event** - Event information
- id, title, description, location, startDateTime, endDateTime, maxCapacity, price, status

**Registration** - Event registrations
- id, event, attendee, status, registrationDate, qrCodeHash

**Location** - Rwandan administrative divisions
- id, name, code, locationType, parentId

**AttendanceRecord** - Check-in records
- id, registration, event, checkInTime, method

### Relationships

- **One-to-One**: Person ↔ Organizer
- **One-to-Many**: Event → Registration, Location (parent chain)
- **Many-to-Many**: Event ↔ Co-organizers (Person entities)

## 🧪 Testing

### Backend Tests

```bash
cd backend
mvn test
```

### Frontend Tests

```bash
cd frontend
npm test
```

### Manual Testing

1. Start both backend and frontend
2. Register a new user
3. Create an event (as organizer)
4. Register for event (as attendee)
5. Test QR code check-in
6. View analytics dashboard

## 🚀 Deployment

### Backend Deployment

1. **Build JAR**
   ```bash
   cd backend
   mvn clean package -DskipTests
   ```

2. **Run JAR**
   ```bash
   java -jar target/smarteventregistration-0.0.1-SNAPSHOT.jar
   ```

3. **Environment Variables**
   ```bash
   export SPRING_DATASOURCE_URL=jdbc:postgresql://...
   export SPRING_DATASOURCE_USERNAME=...
   export SPRING_DATASOURCE_PASSWORD=...
   export JWT_SECRET=...
   ```

### Frontend Deployment

1. **Build for Production**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy `dist/` folder**
   - Serve with Nginx, Apache, or any static file server
   - Configure proxy for `/api` requests to backend

### Docker Deployment (Optional)

```dockerfile
# Backend Dockerfile
FROM openjdk:17-jdk-slim
COPY target/*.jar app.jar
ENTRYPOINT ["java","-jar","/app.jar"]

# Frontend Dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html
```

## 📝 Development Guidelines

### Code Style

**Backend:**
- Follow Java naming conventions
- Use meaningful variable names
- Add JavaDoc comments for public methods
- Follow Spring Boot best practices

**Frontend:**
- Use functional components with hooks
- Follow React best practices
- Use meaningful component names
- Add PropTypes or TypeScript types

### Git Workflow

1. Create feature branch
2. Make changes
3. Commit with descriptive messages
4. Push to remote
5. Create pull request

## 🐛 Troubleshooting

### Common Issues

**Backend won't start:**
- Check PostgreSQL is running
- Verify database credentials
- Check port 8080 is available

**Frontend can't connect to backend:**
- Verify backend is running
- Check CORS configuration
- Verify proxy settings in `vite.config.js`

**Authentication issues:**
- Check JWT secret is set
- Verify token expiration
- Check localStorage for token

## 📚 Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Vite Documentation](https://vitejs.dev)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is for educational purposes.

## 👥 Authors

- Development Team

## 🙏 Acknowledgments

- Spring Boot community
- React community
- All contributors

---

**Built with ❤️ using Spring Boot and React**

For detailed documentation:
- Backend API: See `backend/README.md`
- Frontend UI: See `frontend/README.md`
