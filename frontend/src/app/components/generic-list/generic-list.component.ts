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
  @Input() fields!: any[];

  items: any[] = [];
  form: any = {};
  editingItem: any = null;
  relationsData: any = {};

  constructor(private service: BaseService<any>) {}


  load() {
    this.service.getAll(this.endpoint)
      .subscribe(data => this.items = data);
  }
  schema: any = {};

  ngOnInit() {
    this.loadSchema();
    this.load();
  }

  loadSchema() {
    this.service.getAll(this.endpoint + '/schema')
      .subscribe(data => {
        this.schema = data;
      });
  }

  // Array handlers
  addArrayItem(field: string) {
    this.form[field] ??= [];
    this.form[field].push({});
  }

  removeArrayItem(field: string, index: number) {
    this.form[field]?.splice(index, 1);
  }

  // Nested setter
  getNestedValue(parent: string, child: string | number | symbol): any {
    if (!this.form[parent]) return '';
    return this.form[parent][child as string];
  }

  setNestedValue(parent: string, child: string | number | symbol, value: any): void {
    if (!this.form[parent]) {
      this.form[parent] = {};
    }
    this.form[parent][child as string] = value;
  }

  typeof(obj: any): string {
    return typeof obj;
  }




  submit() {
    this.service.create(this.endpoint, this.form)
      .subscribe(() => {
        this.form = {};
        this.load();
      });
  }

  edit(item: any) {
    this.editingItem = { ...item };
  }

  save() {
    this.service.update(this.endpoint, this.editingItem._id, this.editingItem)
      .subscribe(() => {
        this.editingItem = null;
        this.load();
      });
  }

  delete(id: string) {
    this.service.delete(this.endpoint, id)
      .subscribe(() => this.load());
  }
}