import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly SAVED_CITIES_KEY = 'savedCities';

  constructor() { }

  getSavedCities(): string[] {
    const savedCities = localStorage.getItem(this.SAVED_CITIES_KEY);
    return savedCities ? JSON.parse(savedCities) : ['London', 'New York', 'Tokyo', 'Paris', 'Sydney'];
  }

  saveCities(cities: string[]): void {
    localStorage.setItem(this.SAVED_CITIES_KEY, JSON.stringify(cities));
  }

  addCity(city: string): string[] {
    const cities = this.getSavedCities();
    if (!cities.includes(city)) {
      cities.unshift(city);
      if (cities.length > 5) {
        cities.pop();
      }
      this.saveCities(cities);
    }
    return cities;
  }

  removeCity(city: string): string[] {
    const cities = this.getSavedCities().filter(c => c !== city);
    this.saveCities(cities);
    return cities;
  }
}