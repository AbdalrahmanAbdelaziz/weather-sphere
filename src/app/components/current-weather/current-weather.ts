import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrentWeather } from '../../models/weather.model';

@Component({
  selector: 'app-current-weather',
  imports: [CommonModule, FormsModule],
  templateUrl: './current-weather.html',
  styleUrl: './current-weather.css'
})
export class CurrentWeatherComponent implements OnInit{

  @Input() weather: CurrentWeather | null = null;
  @Input() loading = false;
  @Input() error = false;

  constructor(){}

  ngOnInit(): void {
    
  }

}
