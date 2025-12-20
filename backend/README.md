# Smart Event Registration System - Backend

Spring Boot backend application providing RESTful APIs for event management, user registration, authentication, and QR code check-in functionality.

## 🚀 Tech Stack

- **Java 17+**
- **Spring Boot 3.5.6**
- **Spring Data JPA** - Database abstraction layer
- **Spring Security** - Authentication & authorization
- **PostgreSQL** - Primary database
- **H2 Database** - Testing database
- **JWT** - Token-based authentication
- **MapStruct** - DTO mapping
- **ZXing** - QR code generation
- **Maven** - Dependency management

## 📁 Project Structure

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/example/smarteventregistration/
│   │   │   ├── controller/      # REST API controllers
│   │   │   ├── service/         # Business logic layer
│   │   │   ├── repository/      # Data access layer (JPA)
│   │   │   ├── entity/          # JPA entities
│   │   │   ├── dto/             # Data Transfer Objects
│   │   │   ├── mapper/          # MapStruct mappers
│   │   │   ├── security/        # Security configuration
│   │   │   ├── exception/       # Exception handling
│   │   │   ├── config/          # Configuration classes
│   │   │   ├── component/       # Components (DataSeeder)
│   │   │   └── util/            # Utility classes
│   │   └── resources/
│   │       └── application.properties
│   └── test/                    # Unit and integration tests
└── pom.xml
```

## 🔧 Configuration

### Database Setup

1. **Install PostgreSQL** (if not already installed)

2. **Create Database**
   ```sql
   CREATE DATABASE smarteventregistration;
   ```

3. **Update `application.properties`**
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/smarteventregistration
   spring.datasource.username=postgres
   spring.datasource.password=your_password
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true
   ```

### Application Properties

Key configuration in `src/main/resources/application.properties`:

```properties
# Server
server.port=8080

# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/smarteventregistration
spring.datasource.username=postgres
spring.datasource.password=your_password

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# JWT
jwt.secret=your-secret-key-here
jwt.expiration=86400000

# CORS
cors.allowed-origins=http://localhost:5173
```

## 🏃 Running the Application

### Prerequisites
- Java 17 or higher
- Maven 3.6+
- PostgreSQL 12+

### Run with Maven
```bash
cd backend
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`

### Build JAR
```bash
mvn clean package
java -jar target/smarteventregistration-0.0.1-SNAPSHOT.jar
```

## 📡 API Endpoints

### Base URL
```
http://localhost:8080/api
```

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/verify-email` - Verify email
- `POST /api/auth/2fa/init` - Initialize 2FA
- `POST /api/auth/2fa/verify` - Verify 2FA code
- `POST /api/auth/2fa/login` - Login with 2FA
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user

### Events
- `GET /api/events` - Get all events
- `GET /api/events/{id}` - Get event by ID
- `POST /api/events` - Create event (Organizer+)
- `PUT /api/events/{id}` - Update event (Organizer+)
- `DELETE /api/events/{id}` - Delete event (Organizer+)
- `GET /api/events/search/available` - Get available events
- `GET /api/events/recommendations/trending` - Get trending events
- `GET /api/events/recommendations/this-week` - Get this week's events

### Registrations
- `POST /api/registrations` - Register for event
- `GET /api/registrations` - Get all registrations
- `GET /api/registrations/{id}` - Get registration by ID
- `GET /api/registrations/attendee/{attendeeId}` - Get user's registrations
- `POST /api/registrations/{id}/qr/issue` - Issue QR code
- `GET /api/registrations/{id}/qr.png` - Download QR image
- `POST /api/registrations/{id}/check-in` - Check in attendee
- `GET /api/registrations/validate/hash/{hash}` - Validate QR hash
- `GET /api/registrations/check/{eventId}/{attendeeId}` - Check if registered

### Search
- `GET /api/search/global?query={query}` - Global search (events, people)

### Locations
- `GET /api/locations` - Get all locations
- `GET /api/locations/provinces` - Get provinces
- `GET /api/locations/districts` - Get districts
- `GET /api/locations/{id}` - Get location by ID

## 🔐 Security

### Authentication
- JWT token-based authentication
- Password encryption with BCrypt
- OAuth2 support (Google)

### Authorization
Role-based access control with the following roles:
- `ATTENDEE` - Can register for events
- `EVENT_ORGANIZER` - Can create and manage events
- `ORG_ADMIN` - Can manage organization
- `SYSTEM_ADMIN` - Full system access
- `SCANNER_OPERATOR` - Can check in attendees

### Security Configuration
- CORS enabled for frontend
- CSRF disabled (stateless JWT)
- Public endpoints: `/api/auth/**`, `/api/search/**`, `/api/locations/**`
- Protected endpoints require authentication

## 🗄️ Database Schema

### Key Entities
- **Person** - User accounts
- **Organizer** - Event organizers
- **Event** - Event information
- **Registration** - Event registrations
- **Location** - Rwandan administrative divisions
- **AttendanceRecord** - Check-in records
- **Notification** - In-app notifications

### Relationships
- One-to-One: Person ↔ Organizer
- One-to-Many: Event → Registration
- Many-to-Many: Event ↔ Co-organizers

## 🧪 Testing

### Run Tests
```bash
mvn test
```

### Test Coverage
- Unit tests for services
- Integration tests for controllers
- Repository tests

## 📦 Dependencies

Key dependencies in `pom.xml`:
- `spring-boot-starter-web` - Web framework
- `spring-boot-starter-data-jpa` - JPA support
- `spring-boot-starter-security` - Security
- `spring-boot-starter-validation` - Validation
- `postgresql` - PostgreSQL driver
- `h2` - H2 database (testing)
- `jwt` - JWT library
- `mapstruct` - DTO mapping
- `zxing` - QR code generation

## 🔍 Key Features

### QR Code System
- Hash-based QR codes
- One-time use validation
- Secure check-in process
- QR image generation

### Location System
- Single-table hierarchy for Rwandan locations
- Province → District → Sector → Cell → Village
- Location-based queries

### Exception Handling
- Global exception handler
- Custom exceptions (ResourceNotFound, BadRequest, Conflict)
- Consistent error responses

## 🐛 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials in `application.properties`
- Ensure database exists

### Port Already in Use
- Change port in `application.properties`: `server.port=8081`
- Or stop the process using port 8080

### JWT Token Issues
- Verify JWT secret is set
- Check token expiration time
- Ensure token is sent in Authorization header

## 📝 Development Notes

### Adding New Endpoints
1. Create controller in `controller/` package
2. Add service method in `service/` package
3. Add repository method if needed
4. Update security config if endpoint needs protection
5. Add DTOs if needed

### Database Migrations
- Currently using `spring.jpa.hibernate.ddl-auto=update`
- For production, consider using Flyway or Liquibase

## 🚀 Deployment

### Build for Production
```bash
mvn clean package -DskipTests
```

### Environment Variables
Set these in production:
- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`
- `JWT_SECRET`

## 📚 Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)
- [Spring Security](https://spring.io/projects/spring-security)

---

**Backend API Documentation** - For detailed API documentation, see the main README.md
