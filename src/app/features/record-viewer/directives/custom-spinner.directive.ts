import { Directive, input, ElementRef, AfterViewInit } from '@angular/core';

@Directive({ selector: "[customSpinner]" })
export class CustomSpinnerDirective implements AfterViewInit{

  readonly spinnerColor = input<string>();

  constructor(
    private elem: ElementRef
  ){}

  ngAfterViewInit(){
    if(!!this.spinnerColor()){
      const element = this.elem.nativeElement;
      const circle = element.querySelector("circle");
      circle.style.stroke = this.spinnerColor();
    }
  }

}

// Code from https://stackoverflow.com/questions/48786027/angular-material-mat-spinner-custom-color
