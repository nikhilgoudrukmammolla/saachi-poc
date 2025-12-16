# LifeFlow Suite - Personal Life Management Application

A comprehensive personal life management application built with React, TypeScript, and Supabase. Manage your todos, notes, expenses, health tracking, calendar events, and more in one place.

## ✨ Features

### 🔐 Authentication
- User registration and login with Supabase Auth
- Secure user sessions with automatic redirects
- Protected routes for authenticated users

### 📊 Dashboard
- Real-time statistics from all modules
- Recent activity feed
- Quick action buttons
- Dynamic data fetching from database

### ✅ Todo Management
- Create, edit, and delete tasks
- Priority levels (Low, Medium, High)
- Status tracking (Pending, Completed)
- Due date support
- Real-time database synchronization

### 📝 Notes System
- General and diary note types
- Rich text content support
- Search functionality
- Category organization
- Full CRUD operations

### 💰 Expense Tracking
- Log expenses with categories
- Payment method tracking
- Monthly and total spending analytics
- Category-wise expense breakdown
- Date-based filtering

### 🏃‍♂️ Health & Fitness
- Weight and BMI tracking
- Exercise logging with duration
- Calorie burn tracking
- Nutrition notes
- Weekly exercise statistics

### 📅 Calendar & Events
- Schedule events with reminders
- Event types (Meeting, Birthday, Appointment, Other)
- Location and time support
- Today's events and upcoming events
- Full event management

### 🚀 Additional Modules
- **Stocks**: Track stock predictions and investments
- **Trips**: Plan and manage travel itineraries
- **Portfolio**: Investment portfolio management
- **News**: Stay updated with latest news

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Components**: Shadcn/ui + Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **State Management**: React Hooks + Context
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Forms**: React Hook Form (planned)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd life-flow-suite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Copy your project URL and anon key
   - Update `src/integrations/supabase/client.ts` with your credentials

4. **Database Setup**
   The application includes SQL migrations in the `supabase/migrations/` folder. Run these in your Supabase SQL editor to create the necessary tables.

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5173`

## 🗄️ Database Schema

The application uses the following main tables:

- **todos**: Task management with priority and status
- **notes**: Note-taking with categories and tags
- **expenses**: Financial tracking with categories
- **health_fitness**: Health and exercise records
- **calendar_events**: Event scheduling and reminders
- **stock_predictions**: Investment tracking
- **trips**: Travel planning and management
- **profiles**: User profile information

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabase Setup
1. Enable Row Level Security (RLS) on all tables
2. Create policies for user data isolation
3. Set up authentication providers as needed

## 📱 Usage

### First Time Setup
1. Navigate to the application
2. Create a new account or sign in
3. Start adding your data in any module

### Daily Usage
- **Dashboard**: Get an overview of your life
- **Todos**: Manage daily tasks and priorities
- **Notes**: Jot down thoughts and ideas
- **Expenses**: Track your spending
- **Health**: Log workouts and health metrics
- **Calendar**: Schedule and manage events

## 🔒 Security Features

- Row Level Security (RLS) for data isolation
- User authentication required for all operations
- Secure API endpoints with user validation
- Automatic session management

## 🚧 Development

### Project Structure
```
src/
├── components/          # Reusable UI components
├── hooks/              # Custom React hooks
├── integrations/       # External service integrations
├── lib/                # Utility functions and API calls
├── pages/              # Application pages
└── types/              # TypeScript type definitions
```

### Adding New Features
1. Create database table and types
2. Add API functions in `src/lib/data.ts`
3. Create React component in `src/pages/`
4. Add route in `src/App.tsx`
5. Update navigation in sidebar

### Database Operations
All database operations are centralized in `src/lib/data.ts` with the following pattern:
- `getAll()`: Fetch all records for current user
- `create()`: Add new record
- `update()`: Modify existing record
- `delete()`: Remove record
- `getBy*()`: Filtered queries

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the Supabase documentation
- Review the React and TypeScript documentation

## 🔮 Future Enhancements

- [ ] Mobile app (React Native)
- [ ] Data export/import functionality
- [ ] Advanced analytics and reporting
- [ ] Integration with external services
- [ ] Offline support with PWA
- [ ] Multi-language support
- [ ] Dark/light theme toggle
- [ ] Advanced search and filtering
- [ ] Data visualization charts
- [ ] Goal tracking and achievements

---

**LifeFlow Suite** - Organize your life, one module at a time! 🎯
