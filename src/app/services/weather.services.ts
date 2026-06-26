import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, Observable, switchMap } from 'rxjs';
import { CurrentWeather, Forecast, ForecastItem } from '../models/weather.model';

@Injectable({
  providedIn: 'root'
})
export class WeatherServices {

  private API_KEY = "4eb1106b61dc9b5cfc218c273ba3a2ac";
  private BASE_URL = "https://api.openweathermap.org/data/2.5";


  constructor(private http: HttpClient){

  }


  getCurrentWeather(city: string): Observable<CurrentWeather> {
    return this.http.get<CurrentWeather>(
      `${this.BASE_URL}/weather?q=${city}&units=metric&appid=${this.API_KEY}`
    );
  }


  getForecast(city: string): Observable<Forecast>{
    return this.http.get<Forecast>(
      `${this.BASE_URL}/forecast?q=${city}&units=metric&appid=${this.API_KEY}`
    );
  }




    getWeatherAndForecast(city: string) {
    return forkJoin([
      this.getCurrentWeather(city),
      this.getForecast(city)
    ]);
  }


   getWeatherAndForecastByCoords(lat: number, lon: number) {
    return forkJoin([
      this.getWeatherByCoords(lat, lon),
      this.getForecastByCoords(lat, lon)
    ]);
  }


  processForecastData(forecast: Forecast) {
    const forecastByDay: { [key: string]: ForecastItem } = {};
    
    forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000).toLocaleDateString();
      if (!forecastByDay[date] || new Date(item.dt * 1000).getHours() === 12) {
        forecastByDay[date] = item;
      }
    });
    
    return Object.values(forecastByDay).slice(1, 4);
  }

   getCurrentLocation(): Observable<GeolocationPosition> {
    return new Observable(observer => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            observer.next(position);
            observer.complete();
          },
          (error) => {
            observer.error(error);
          }
        );
      } else {
        observer.error('Geolocation is not supported by this browser.');
      }
    });
  }

  getWeatherByCoords(lat: number, lon: number): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${this.API_KEY}`
    );
  }

  getForecastByCoords(lat: number, lon: number): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${this.API_KEY}`
    );
  }

  getCurrentLocationWeather(): Observable<any> {
    return this.getCurrentLocation().pipe(
      switchMap(position => {
        const { latitude, longitude } = position.coords;
        return this.getWeatherByCoords(latitude, longitude);
      })
    );
  }

  getCurrentLocationForecast(): Observable<any> {
    return this.getCurrentLocation().pipe(
      switchMap(position => {
        const { latitude, longitude } = position.coords;
        return this.getForecastByCoords(latitude, longitude);
      })
    );
  }


  
}
