import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CurrentWeather, ForecastItem } from './models/weather.model';
import { SavedCities } from './components/saved-cities/saved-cities';
import { WeatherServices } from './services/weather.services';
import { StorageService } from './services/storage.service';
import { Search } from "./components/search/search";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CurrentWeatherComponent } from './components/current-weather/current-weather';
import { Forecast } from './models/weather.model';
import { ForecastComponent } from './components/forecast/forecast';

@Component({
  selector: 'app-root',
  imports: [Search, CommonModule, FormsModule, CurrentWeatherComponent,  SavedCities, ForecastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit{
  protected readonly title = signal('weather-sphere');

  currentWeather: CurrentWeather | null = null;
  forecast: ForecastItem[] | null = null;
  savedCities: string[] = [];
  loading = false;
  error = false;
  weatherClass = '';
  locationError = false;

  constructor(
    private weatherService: WeatherServices,
    private storageService: StorageService 
  ) {}

  ngOnInit(): void {
    this.savedCities = this.storageService.getSavedCities();
    this.getUserLocationWeather();
  }

  getUserLocationWeather(): void {
    this.loading = true;
    this.error = false;
    this.locationError = false;

    this.weatherService.getCurrentLocationWeather().subscribe({
      next: (weather) => {
        this.currentWeather = weather;
        this.getForecastForLocation(weather.coord.lat, weather.coord.lon);
      },
      error: (err) => {
        console.error('Error getting location:', err);
        this.locationError = true;
        this.loading = false;
        // Fallback to first saved city or default if location fails
        if (this.savedCities.length > 0) {
          this.fetchWeather(this.savedCities[0]);
        } else {
          this.fetchWeather('London');
        }
      }
    });
  }

  getForecastForLocation(lat: number, lon: number): void {
    this.weatherService.getForecastByCoords(lat, lon).subscribe({
      next: (forecastData) => {
        this.forecast = this.processForecastData(forecastData);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error getting forecast:', err);
        this.error = true;
        this.loading = false;
      }
    });
  }

processForecastData(forecastData: Forecast): ForecastItem[] {
  const forecastByDay: { [key: string]: ForecastItem } = {};
  
  forecastData.list.forEach((item: ForecastItem) => {
    const date = new Date(item.dt * 1000).toLocaleDateString();
    if (!forecastByDay[date] || new Date(item.dt * 1000).getHours() === 12) {
      forecastByDay[date] = item;
    }
  });
  
  return Object.values(forecastByDay).slice(1, 4);
}

  onSearch(city: string): void {
    this.fetchWeather(city);
  }

  onLocation(): void {
    this.fetchWeatherForCurrentLocation();
  }

  onRemoveCity(city: string): void {
    this.savedCities = this.storageService.removeCity(city);
    if (this.currentWeather && this.currentWeather.name === city) {
      if (this.savedCities.length > 0) {
        this.fetchWeather(this.savedCities[0]);
      } else {
        this.currentWeather = null;
        this.forecast = null;
      }
    }
  }

  fetchWeather(city: string): void {
    this.loading = true;
    this.error = false;
    this.currentWeather = null;
    this.forecast = null;

    this.weatherService.getWeatherAndForecast(city).subscribe({
      next: ([currentWeather, forecast]) => {
        this.currentWeather = currentWeather;
        this.forecast = this.processForecastData(forecast);
        this.updateBackground(currentWeather.weather[0].main);
        this.savedCities = this.storageService.addCity(currentWeather.name);
      },
      error: (error) => {
        console.error('Error fetching weather data:', error);
        this.error = true;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  fetchWeatherForCurrentLocation(): void {
    if (navigator.geolocation) {
      this.loading = true;
      this.error = false;
      this.currentWeather = null;
      this.forecast = null;

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          this.weatherService.getWeatherAndForecastByCoords(latitude, longitude).subscribe({
            next: ([currentWeather, forecast]) => {
              this.currentWeather = currentWeather;
              this.forecast = this.processForecastData(forecast);
              this.updateBackground(currentWeather.weather[0].main);
              this.savedCities = this.storageService.addCity(currentWeather.name);
            },
            error: (error) => {
              console.error('Error fetching weather data:', error);
              this.error = true;
            },
            complete: () => {
              this.loading = false;
            }
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          if (this.savedCities.length > 0) {
            this.fetchWeather(this.savedCities[0]);
          }
        }
      );
    } else {
      if (this.savedCities.length > 0) {
        this.fetchWeather(this.savedCities[0]);
      }
    }
  }

  updateBackground(weatherCondition: string): void {
    this.weatherClass = '';
    
    const conditionMap: { [key: string]: string } = {
      'Clear': 'clear-sky',
      'Clouds': 'few-clouds',
      'Scattered Clouds': 'scattered-clouds',
      'Broken Clouds': 'broken-clouds',
      'Shower Rain': 'shower-rain',
      'Rain': 'rain',
      'Thunderstorm': 'thunderstorm',
      'Snow': 'snow',
      'Mist': 'mist',
      'Haze': 'haze',
      'Fog': 'fog'
    };
    
    if (conditionMap[weatherCondition]) {
      this.weatherClass = conditionMap[weatherCondition];
    } else {
      this.weatherClass = 'clear-sky';
    }
  }
}