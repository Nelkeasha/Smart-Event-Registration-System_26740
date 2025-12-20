# Smart Event Registration System - Frontend

Modern React application built with Vite, providing a user-friendly interface for event discovery, registration, and management.

## 🚀 Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **Axios** - HTTP client
- **Radix UI** - Accessible component primitives
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Data visualization
- **Lucide React** - Icon library

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/              # Page components
│   │   ├── dashboards/    # Dashboard pages
│   │   ├── Home.jsx        # Home page
│   │   ├── EventDetails.jsx
│   │   ├── Login.jsx
│   │   └── ...
│   ├── components/         # Reusable components
│   │   ├── common/         # Common components
│   │   ├── layout/         # Layout components
│   │   ├── ui/             # UI primitives
│   │   └── ...
│   ├── services/           # API service layer
│   │   ├── authService.js
│   │   ├── eventService.js
│   │   └── ...
│   ├── context/            # React Context providers
│   │   ├── AuthContext.jsx
│   │   └── ToastContext.jsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useAuth.js
│   │   └── useToast.js
│   ├── lib/                # Utilities
│   │   ├── axios.js        # Axios configuration
│   │   └── utils.js
│   ├── App.jsx             # Main app component
│   └── main.jsx            # Entry point
├── public/                 # Static assets
├── package.json
└── vite.config.js
```

## 🔧 Setup & Installation

### Prerequisites
- Node.js 18+ and npm
- Backend API running on `http://localhost:8080`

### Installation

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure API URL**
   The API base URL is configured in `src/lib/axios.js`:
   ```javascript
   const apiClient = axios.create({
       baseURL: '/api',  // Proxied to backend via Vite config
   });
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```
   Application will be available at `http://localhost:5173`

## 🏗️ Build & Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```
Output will be in `dist/` directory

### Preview Production Build
```bash
npm run preview
```

## 🔌 API Integration

### Service Layer
All API calls are made through service modules in `src/services/`:

- `authService.js` - Authentication endpoints
- `eventService.js` - Event management
- `registrationService.js` - Registration management
- `searchService.js` - Global search
- `locationService.js` - Location data
- `organizerService.js` - Organizer management
- `personService.js` - User management

### Axios Configuration
Centralized in `src/lib/axios.js`:
- Base URL configuration
- Request interceptor (adds JWT token)
- Response interceptor (handles 401/403 errors)

## 🎨 UI Components

### Component Library
Built with Radix UI primitives and custom styling:
- Buttons, Cards, Inputs, Modals
- Dropdowns, Selects, Tabs
- Forms, Tables, Badges
- Charts (Recharts)

### Layout Components
- `MainLayout` - Main app layout with sidebar
- `PublicLayout` - Public pages layout
- `Header` - Navigation header
- `Sidebar` - Navigation sidebar

## 🔐 Authentication Flow

### Login Process
1. User enters credentials
2. `authService.login()` called
3. JWT token stored in localStorage
4. User data fetched and stored in context
5. Redirect to appropriate dashboard

### Protected Routes
Routes are protected using `ProtectedRoute` component:
```jsx
<ProtectedRoute allowedRoles={['EVENT_ORGANIZER']}>
  <CreateEvent />
</ProtectedRoute>
```

### Auth Context
Global authentication state managed via `AuthContext`:
- User data
- Authentication status
- Login/logout functions
- Token management

## 📱 Pages & Routes

### Public Routes
- `/` - Home page
- `/login` - Login page
- `/signup` - Registration page
- `/explore` - Event discovery
- `/events/:id` - Event details
- `/forgot-password` - Password recovery

### Protected Routes
- `/dashboard/*` - Role-based dashboards
- `/events/create` - Create event (Organizer+)
- `/events/:id/edit` - Edit event (Organizer+)
- `/analytics` - Analytics dashboard (Organizer+)
- `/tickets` - My tickets (Attendee)
- `/scan` - QR scanner (Scanner+)
- `/profile` - User profile

## 🎯 Key Features

### Event Discovery
- Global search with real-time suggestions
- Category filtering
- Location-based filtering
- Trending events
- Personalized recommendations

### Event Registration
- Event details page
- Checkout flow
- Payment integration (if paid event)
- QR code generation
- Registration confirmation

### Analytics Dashboard
- Page views tracking
- Conversion rate metrics
- Sales analytics
- Attendee geography
- Sales by source

### QR Code System
- QR code generation
- QR image download
- Scanner interface
- One-time use validation
- Check-in tracking

## 🎨 Styling

### Tailwind CSS
Utility-first CSS framework for rapid UI development:
```jsx
<Button className="bg-primary text-white px-4 py-2 rounded">
  Click Me
</Button>
```

### Custom Theme
Theme configuration in `tailwind.config.js`:
- Primary colors
- Typography
- Spacing
- Breakpoints

## 🔄 State Management

### React Query
Used for server state management:
- Data fetching
- Caching
- Background updates
- Optimistic updates

### Context API
Used for global client state:
- Authentication (`AuthContext`)
- Toast notifications (`ToastContext`)

## 📦 Key Dependencies

```json
{
  "react": "^18.x",
  "react-router-dom": "^6.x",
  "@tanstack/react-query": "^5.x",
  "axios": "^1.x",
  "@radix-ui/react-*": "^1.x",
  "tailwindcss": "^3.x",
  "recharts": "^2.x",
  "lucide-react": "^0.x"
}
```

## 🧪 Testing

### Run Tests
```bash
npm test
```

### Component Testing
Components can be tested using React Testing Library

## 🐛 Troubleshooting

### API Connection Issues
- Verify backend is running on port 8080
- Check Vite proxy configuration in `vite.config.js`
- Check browser console for CORS errors

### Build Issues
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

### Authentication Issues
- Check localStorage for token
- Verify token hasn't expired
- Check AuthContext initialization

## 🔧 Configuration

### Vite Config
Proxy configuration in `vite.config.js`:
```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true
    }
  }
}
```

### Environment Variables
Create `.env.local` for environment-specific config:
```
VITE_API_URL=http://localhost:8080
```

## 🚀 Performance Optimization

### Code Splitting
- Route-based code splitting
- Lazy loading for heavy components

### Caching
- React Query caching
- Image optimization
- Static asset caching

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: sm, md, lg, xl
- Responsive navigation
- Mobile menu

## 🔒 Security

### Token Management
- JWT tokens stored in localStorage
- Automatic token refresh
- Secure token transmission

### XSS Protection
- React's built-in XSS protection
- Input sanitization
- Safe HTML rendering

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [React Router](https://reactrouter.com)
- [React Query](https://tanstack.com/query)
- [Tailwind CSS](https://tailwindcss.com)

---

**Frontend Application** - For API documentation, see `backend/README.md`
