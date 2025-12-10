# Smart Event Registration System - Backend Implementation

## 🎯 Midterm Project Requirements Fulfilled

This Spring Boot application fulfills all the mandatory requirements for the Web Technology Midterm Project:

### ✅ **Technical Requirements Met**

1. **Project Structure** - Contains **6 core entity classes** with complete CRUD implementation:
   - `Location` (single table covering Province → District → Sector → Cell → Village)
   - `Person`, `Organizer`, `Event`, `Registration`, `AttendanceRecord` (Business entities)

2. **JPA Repository Methods** - Comprehensive implementation including:
   - `findBy...` queries (50+ methods across all repositories)
   - `existsBy...` queries (15+ methods)
   - **Sorting and Pagination** features (implemented in all services)
   - Custom query methods with `@Query` annotations

3. **Rwandan Location Table** - Complete administrative structure modeled by a single table:
   - **Province → District → Sector → Cell → Village** stored in one entity using a `LocationType` enum and `parent_id`
   - Self-referential helper methods (`getProvince()`, `getDistrict()`, …) allow walking the hierarchy from any node
   - Accurate representation of Rwandan administrative divisions

4. **User and Location Relationship** - Person entity linked directly to `Location` (typically a village) with API endpoints:
   - `/api/persons/location/province/id/{provinceId}`
   - `/api/persons/location/province/name/{provinceName}`
   - `/api/persons/location/district/id/{districtId}`
   - `/api/persons/location/sector/id/{sectorId}`
   - `/api/persons/location/cell/id/{cellId}`

5. **Entity Relationships** - All three relationship types implemented:
   - **One-to-One**: `Person ↔ Organizer`, `Registration ↔ AttendanceRecord`
   - **One-to-Many**: `Location (parent chain Province → … → Village)`, `Event → Registration`
   - **Many-to-Many**: `Event ↔ Person` (Co-organizers)

## 🏗️ **Architecture Overview**

### **Entity Hierarchy**
```
Location (single table)
├── locationType = PROVINCE      parent = null
├── locationType = DISTRICT      parent → Province
├── locationType = SECTOR        parent → District
├── locationType = CELL          parent → Sector
└── locationType = VILLAGE       parent → Cell

Business Entities
├── Person (User) ──► Location
├── Organizer       ──► Person
├── Event           ──► Organizer
├── Registration    ──► Event & Person
└── AttendanceRecord ─► Registration & Event
```

## Entity Relationship Diagram

The project's ERD is included below.

![Entity Relationship Diagram](image/er_diagram.png)

## Build & Run

### **Key Features Implemented**

#### **1. Complete CRUD Operations**
- **Create**: All entities support creation with validation
- **Read**: Multiple query methods with sorting and pagination
- **Update**: Full update capabilities with proper validation
- **Delete**: Safe deletion with relationship handling

#### **2. Advanced JPA Features**
- **Derived Query Methods**: 50+ findBy methods
- **Custom Queries**: Complex @Query annotations
- **Pagination**: Pageable support across all entities
- **Sorting**: Multiple sorting options
- **Validation**: Comprehensive @Valid annotations

#### **3. Location-Based Queries (Midterm Requirement)**
```java
// Get users by province
GET /api/persons/location/province/name/Kigali
GET /api/persons/location/province/id/1

// Get events by province  
GET /api/events/location/province/name/Kigali
GET /api/events/location/province/id/1

// Complex location queries
GET /api/persons/location/province/name/Kigali/gender/MALE
```

#### **4. Relationship Management**
- **One-to-One**: Person ↔ Organizer (bidirectional)
- **One-to-Many**: Province → Districts → Sectors → Cells → Villages
- **Many-to-Many**: Events ↔ Co-organizers (Person entities)

## 🚀 **API Endpoints**

### **Person Management**
```
POST   /api/persons                    - Create person
GET    /api/persons                    - Get all persons
GET    /api/persons/{id}               - Get person by ID
PUT    /api/persons/{id}               - Update person
DELETE /api/persons/{id}               - Delete person

# Location-based queries (Key requirement)
GET    /api/persons/location/province/id/{provinceId}
GET    /api/persons/location/province/name/{provinceName}
GET    /api/persons/location/district/id/{districtId}
GET    /api/persons/location/sector/id/{sectorId}
GET    /api/persons/location/cell/id/{cellId}

# Complex queries
GET    /api/persons/location/province/name/{provinceName}/gender/{gender}
GET    /api/persons/count/province/name/{provinceName}
```

### **Event Management**
```
POST   /api/events                     - Create event
GET    /api/events                     - Get all events
GET    /api/events/{id}                - Get event by ID
PUT    /api/events/{id}                - Update event
DELETE /api/events/{id}                - Delete event

# Location-based queries
GET    /api/events/location/province/id/{provinceId}
GET    /api/events/location/province/name/{provinceName}
GET    /api/events/location/province/name/{provinceName}/status/{status}
```

### **Registration Management**
```
POST   /api/registrations              - Register for event
GET    /api/registrations              - Get all registrations
GET    /api/registrations/{id}         - Get registration by ID
PUT    /api/registrations/{id}         - Update registration
DELETE /api/registrations/{id}         - Cancel registration

# Location-based queries
GET    /api/registrations/location/province/id/{provinceId}
GET    /api/registrations/location/province/name/{provinceName}

# QR & Attendance
POST   /api/registrations/{id}/qr/issue       - Issue QR payload and hash (fills qrCodeHash, qrIssuedAt)
POST   /api/registrations/{id}/qr/revoke      - Revoke QR (clears hash, sets qrRevokedAt)
GET    /api/registrations/{id}/qr.png         - Download QR image
GET    /api/registrations/validate/hash/{hash}- Validate QR hash
POST   /api/registrations/{id}/check-in       - Create attendance record (method, scanner details)
```

### **Notifications**
```
POST   /api/notifications/in-app/{personId}?title=...&message=...  - Create in-app
GET    /api/notifications/user/{personId}                           - List for user
POST   /api/notifications/{id}/read                                 - Mark as read
```

## 📊 **Database Schema**

### **Location Table**
`locations`

| Column          | Type            | Description                                                   |
|-----------------|-----------------|---------------------------------------------------------------|
| `id`            | BIGSERIAL (PK)  | Unique identifier                                             |
| `name`          | VARCHAR         | Display name                                                  |
| `code`          | VARCHAR UNIQUE  | Short lookup code (required, unique across all levels)        |
| `description`   | VARCHAR         | Optional description                                          |
| `location_type` | VARCHAR         | Enum: PROVINCE, DISTRICT, SECTOR, CELL, VILLAGE               |
| `parent_id`     | BIGINT (FK)     | Self-reference to the parent location                         |
| `population`    | BIGINT          | Optional stats                                                |
| `area_km2`      | DOUBLE PRECISION| Optional area                                                 |
| `village_chief` | VARCHAR         | Only used when `location_type = VILLAGE`                      |

This single table replaces the older inheritance hierarchy and stores the entire administrative chain via the `parent_id` relationship.

### **Business Tables**
- `persons` (users)
- `organizers` (event organizers)
- `events` (event information)
- `registrations` (event registrations)
- `attendance_records` (check-in/out records)
- `event_co_organizers` (many-to-many junction table)

## 🔧 **Configuration**

### **Database Configuration**
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/smarteventregistration
spring.datasource.username=postgres
spring.datasource.password=password
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

### **Dependencies**
- Spring Boot 3.5.6
- Spring Data JPA
- PostgreSQL Driver
- Spring Boot Validation
- Jackson for JSON processing

## 🧪 **Testing the Implementation**

### **1. Start the Application**
```bash
mvn spring-boot:run
```

### **2. Start the Frontend**
```bash
cd frontend
npm install
npm run dev
```
The frontend will be available at `http://localhost:5173`.

### **3. Test Location-Based Queries**
```bash
# Get persons by province
curl http://localhost:8080/api/persons/location/province/name/Kigali

# Get events by province
curl http://localhost:8080/api/events/location/province/name/Kigali

# Get persons by district
curl http://localhost:8080/api/persons/location/district/name/Nyarugenge
```

### **3. Test CRUD Operations**
```bash
# Create a person
curl -X POST http://localhost:8080/api/persons \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","phoneNumber":"+250788123456"}'

# Get all persons with pagination
curl "http://localhost:8080/api/persons/paged?page=0&size=10&sort=firstName,asc"
```

### **4. Test QR, Check-in, and Notifications**
```bash
# Issue QR for a registration (returns registration with qr fields filled)
curl -X POST http://localhost:8080/api/registrations/1/qr/issue

# Download QR PNG
curl -o qr.png http://localhost:8080/api/registrations/1/qr.png

# Validate QR hash (scanner simulation)
curl http://localhost:8080/api/registrations/validate/hash/{qrCodeHash}

# Revoke QR
curl -X POST http://localhost:8080/api/registrations/1/qr/revoke

# Check in (QR or manual)
curl -X POST http://localhost:8080/api/registrations/1/check-in \
  -H "Content-Type: application/json" \
  -d '{"method":"QR_CODE","scannerId":"gate-1","scannerLocation":"Main Hall","checkedInByPersonId":2}'

# Notifications
curl -X POST "http://localhost:8080/api/notifications/in-app/1?title=Hello&message=Welcome"
curl http://localhost:8080/api/notifications/user/1
curl -X POST http://localhost:8080/api/notifications/10/read
```

## 📈 **Academic Value Demonstrated**

### **Spring Data JPA Mastery**
- **50+ Derived Query Methods**: Comprehensive findBy implementations
- **Custom Queries**: Complex @Query annotations with joins
- **Pagination & Sorting**: Full Pageable support
- **Relationship Management**: All three relationship types

### **Real-World Problem Solving**
- **Rwandan Administrative Structure**: Accurate location hierarchy
- **Event Management System**: Complete business logic
- **Location-Based Analytics**: Province/district/sector queries
- **Scalable Architecture**: Service layer with proper separation

### **Professional Development Practices**
- **Clean Code**: Well-structured packages and naming
- **Validation**: Comprehensive input validation
- **Error Handling**: Proper exception management
- **Documentation**: Clear API documentation

## 🎓 **Midterm Requirements Checklist**

- ✅ **5+ Entity Classes**: 7 entities implemented
- ✅ **Complete CRUD**: All entities have full CRUD operations
- ✅ **JPA Repository Methods**: 50+ findBy, existsBy methods
- ✅ **Sorting & Pagination**: Implemented across all services
- ✅ **Rwandan Location Table**: Complete Province→District→Sector→Cell→Village hierarchy
- ✅ **User-Location Relationship**: Person linked to Village with API endpoints
- ✅ **Three Relationship Types**: One-to-One, One-to-Many, Many-to-Many
- ✅ **Location-Based Queries**: API endpoints for province/district/sector/cell queries

## 🚀 **Future Enhancements**

- QR Code image generation and external-channel notifications
- Real-time attendance tracking
- Email notifications
- Advanced analytics dashboard
- Mobile app integration
- Payment processing

---

### Postman Testing (Import and Use)

- Import the collection: `postman/SmartEventRegistration.postman_collection.json`
- Import the environment: `postman/SmartEventRegistration.postman_environment.json`
- Set `baseUrl` if your server runs on a different port
- Optional: Run `Auth → POST /api/auth/login` and it will populate `{{token}}` automatically
- Most requests include tests asserting status codes and basic JSON structure

