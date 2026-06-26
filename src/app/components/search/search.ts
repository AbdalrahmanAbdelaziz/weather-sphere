import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search',
  imports: [CommonModule, FormsModule],
  templateUrl: './search.html',
  styleUrl: './search.css'
})
export class Search {
  @Output() search = new EventEmitter<string>();
  @Output() location = new EventEmitter<void>();
  
  city = '';


  onSearch(){
    if(this.city.trim()){
      this.search.emit(this.city.trim());
      this.city = '';
    }
  }

  onLocation(){
    this.location.emit();
  }

}
