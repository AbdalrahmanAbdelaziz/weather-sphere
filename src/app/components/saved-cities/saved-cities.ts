import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-saved-cities',
  imports: [CommonModule],
  templateUrl: './saved-cities.html',
  styleUrl: './saved-cities.css'
})
export class SavedCities {

    @Input() cities: string[] = [];
  @Output() citySelected = new EventEmitter<string>();
  @Output() cityRemoved = new EventEmitter<string>();

  onCityClick(city: string) {
    this.citySelected.emit(city);
  }

  onRemoveCity(event: Event, city: string) {
    event.stopPropagation();
    this.cityRemoved.emit(city);
  }

}
