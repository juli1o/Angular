import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { forkJoin, Observable } from 'rxjs';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-tasks',
  providers: [provideNativeDateAdapter()],
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})

export class Tasks implements OnInit {
  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing = false;

  constructor(private tasksService: TasksService) {}

  ngOnInit(): void {
    this.tasksService.index().subscribe((tasks: Task[]): void => {
      this.tasks = tasks;
    });
  }

  addTask(): void {
    if (!this.newTask.title?.trim()) {
      return;
    }

    this.newTask.completed = false;
    this.newTask.archived = false;
    this.isProcessing = true;

    this.tasks.unshift({ ...this.newTask });

    this.tasksService.post(this.newTask).subscribe({
      next: (): void => {
        this.newTask = {};
        this.isProcessing = false;
        this.ngOnInit();
      },
      error: (): void => {
        this.isProcessing = false;
      },
    });
  }


  handleChange(task: Task): void {
    this.tasksService.put(task).subscribe({
      error: (err: any) => {
        alert(err);
        this.ngOnInit();
      },
    });
  }

  archiveCompleted(): void {
    const observables: Observable<any>[] = [];
    for (const task of this.tasks) {
      if (!task.completed) {
        continue;
      }

      task.archived = true;
      observables.push(this.tasksService.put(task));
    }

    if (observables.length === 0) {
      return;
    }

    forkJoin(observables).subscribe((): void => {
      this.ngOnInit();
    });
  }

  canAddTask(): boolean {
    return !!this.newTask.title?.trim();
  }

  canArchiveCompleted(): boolean {
    return this.tasks.some((task: Task) => !!task.completed);
  }

}