import { Component, Input } from '@angular/core';
import { ForecastItem } from '../../models/weather.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forecast-component',
  imports: [CommonModule],
  templateUrl: './forecast.html',
  styleUrl: './forecast.css'
})
export class ForecastComponent {
  @Input() forecast: ForecastItem[] | null = null;
}