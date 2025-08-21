# 🗺️ AI Trip Planner with 3D Maps & Trip Tracking

A comprehensive AI-powered trip planning application featuring interactive 3D maps, real-time trip tracking, and advanced route optimization.

## ✨ Features

### 🗺️ **Interactive 3D Map Experience**
- **Real-time 3D Visualization**: Explore destinations with realistic 3D buildings and terrain
- **Multiple Map Styles**: Streets, Satellite, Dark, Light, Outdoors, and Navigation views
- **Live Trip Tracking**: Real-time location updates with progress visualization
- **Route Optimization**: Smart waypoint ordering and alternative route suggestions
- **Weather Integration**: Real-time weather overlays and forecasts
- **Traffic Visualization**: Live traffic data with color-coded congestion levels

### 📍 **Advanced Location Selection**
- **Smart Autocomplete**: Powered by Mapbox Geocoding API
- **Current Location Detection**: GPS-based location services
- **Location Categories**: POI, addresses, and custom locations
- **Waypoint Management**: Add, remove, and reorder waypoints
- **Location History**: Track recent searches and selections

### 🚗 **Smart Transportation Features**
- **Parking Solutions**: Find nearby parking spots with walking directions
- **Public Transport**: Bus, train, and boat route integration
- **Real-time Schedules**: Live transit information and updates
- **Alternative Routes**: Multiple route options with different preferences
- **Traffic Avoidance**: Intelligent routing around congestion

### 📊 **Trip Tracking & Analytics**
- **Live Progress Tracking**: Real-time trip progress with visual indicators
- **Trip Statistics**: Distance, duration, speed, and environmental impact
- **Waypoint Completion**: Track visited and pending locations
- **Environmental Impact**: Carbon footprint and fuel consumption estimates
- **Trip History**: Complete journey recording and playback

### 🤖 **AI-Powered Planning**
- **Personalized Recommendations**: AI-generated itineraries based on preferences
- **Smart Suggestions**: Context-aware travel tips and advice
- **Budget Optimization**: Cost-effective route and accommodation suggestions
- **Interest Matching**: Activities and attractions based on user preferences

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Mapbox API key (for full functionality)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-trip-planner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_token_here
   OPENAI_API_KEY=your_openai_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🛠️ Technology Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **React Hook Form**: Form management with validation
- **Zod**: Schema validation

### Maps & Location
- **Mapbox GL JS**: Interactive 3D maps
- **Mapbox Geocoding API**: Location search and autocomplete
- **Mapbox Directions API**: Route calculation and optimization
- **Mapbox Traffic API**: Real-time traffic data

### AI & Backend
- **OpenAI API**: AI-powered trip planning
- **Next.js API Routes**: Server-side functionality
- **Vercel**: Deployment and hosting

## 📱 Usage Guide

### Planning a Trip

1. **Set Locations**
   - Enter start location (optional)
   - Select destination with autocomplete
   - Add waypoints for multi-stop trips

2. **Configure Preferences**
   - Choose travel style (Adventure, Relaxation, etc.)
   - Select travel mode (Car, Public Transport, etc.)
   - Set duration and budget
   - Select interests and activities

3. **View Interactive Map**
   - Explore 3D visualization
   - Toggle map styles and layers
   - View route optimization
   - Check weather and traffic

### Trip Tracking

1. **Start Tracking**
   - Click "Start Trip" in the trip tracker
   - Real-time location updates begin
   - Progress bar shows completion percentage

2. **Monitor Progress**
   - View live statistics (distance, time, speed)
   - Track waypoint completion
   - Monitor environmental impact

3. **Complete Trip**
   - Automatic completion detection
   - Trip summary and analytics
   - Export trip data

## 🎯 Key Components

### Core Components
- `EnhancedMapWithTracking`: Main 3D map with trip tracking
- `TripTracker`: Real-time trip progress and statistics
- `LocationSelector`: Smart location search and selection
- `EnhancedTripPlanningForm`: Streamlined trip planning form
- `ItineraryDisplay`: Trip plan visualization

### Map Features
- **3D Building Visualization**: Realistic urban environments
- **Terrain Mapping**: Natural landscape features
- **Route Visualization**: Interactive path display
- **Marker Management**: Dynamic location indicators
- **Layer Controls**: Toggle various map features

### Tracking Features
- **Progress Monitoring**: Real-time trip advancement
- **Statistics Dashboard**: Comprehensive trip metrics
- **Environmental Impact**: Carbon footprint calculation
- **Location History**: Complete journey recording

## 🔧 Configuration

### Mapbox Setup
1. Create a Mapbox account at [mapbox.com](https://mapbox.com)
2. Generate an access token
3. Add to environment variables

### API Keys
- **Mapbox**: Required for maps and location services
- **OpenAI**: Required for AI trip planning
- **OpenWeatherMap**: Optional for weather features

## 📊 Performance Features

### Optimization
- **Lazy Loading**: Components load on demand
- **Image Optimization**: Next.js automatic optimization
- **Code Splitting**: Efficient bundle management
- **Caching**: Smart data caching strategies

### Monitoring
- **Real-time Updates**: Live data synchronization
- **Error Handling**: Graceful error recovery
- **Loading States**: User-friendly loading indicators
- **Offline Support**: Basic offline functionality

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
vercel --prod
```

### Other Platforms
- **Netlify**: Compatible with Next.js
- **AWS**: Amplify or custom deployment
- **Docker**: Containerized deployment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Mapbox**: For excellent mapping APIs and documentation
- **OpenAI**: For AI-powered trip planning capabilities
- **Next.js Team**: For the amazing React framework
- **Tailwind CSS**: For the utility-first CSS framework

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting guide

---

**Happy Traveling! 🌍✈️**
