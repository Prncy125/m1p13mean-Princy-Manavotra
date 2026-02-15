import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseService } from '../../services/base.service';

@Component({
  selector: 'app-generic-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './generic-list.component.html',
  styleUrls: ['./generic-list.component.css']
})

export class GenericListComponent implements OnInit {

  @Input() endpoint!: string;

  items: any[] = [];
  schema: any = {};
  form: any = {};
  editingItem: any = null;
  relationsData: any = {};

  constructor(private service: BaseService<any>) {}

  ngOnInit() {
    this.loadSchema();
  }

  loadSchema() {
    this.service.getSchema(this.endpoint)
      .subscribe(schema => {
        this.schema = schema;
        this.initializeForm();
        this.load();
        this.loadRelations();
      });
  }

  initializeForm() {
    Object.keys(this.schema).forEach(key => {

      const field = this.schema[key];

      if (field.type === 'array-primitive') {
        this.form[key] = [];
      }

      if (field.type === 'array-nested') {
        this.form[key] = [];
      }

      if (field.type === 'nested') {
        this.form[key] = {};
      }
    });
  }

  load() {
    this.service.getAll(this.endpoint)
      .subscribe(data => this.items = data);
  }

  loadRelations() {
    Object.keys(this.schema).forEach(key => {

      if (this.schema[key].type === 'relation') {

        const ref = this.schema[key].ref.toLowerCase() + 's';

        this.service.getAll(ref)
          .subscribe(data => {
            this.relationsData[key] = data;
          });
      }
    });
  }

  submit() {
    this.service.create(this.endpoint, this.form)
      .subscribe(() => {
        this.form = {};
        this.initializeForm();
        this.load();
      });
  }

  delete(id: string) {
    this.service.delete(this.endpoint, id)
      .subscribe(() => this.load());
  }

  stringify(value: any): string {
    if (!value) return '';
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return value;
  }
}
