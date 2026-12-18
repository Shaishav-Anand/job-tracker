import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCount } from '../counter.selector';
import { decreament, increament, reset } from '../counter.actions';

@Component({
  imports: [],
  selector: 'app-counter',
  styleUrl: './counter.css',
  templateUrl: './counter.html',
})
export class Counter {

  store = inject(Store)

  count = this.store.selectSignal(selectCount)

  onIncreament(){
    this.store.dispatch(increament())
  }

  onDecreament(){
    this.store.dispatch(decreament())
  }

  onReset(){
    this.store.dispatch(reset())
  }

}
