import { Component, Input, EventEmitter, Output, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Store } from '@ngrx/store';

import { 
  ModifyClassStatusModel, ScheduledClassModel 
} from 'src/app/models/scheduled-class.model';
import { 
  ScheduledClassesState 
} from '../../../classes-state/scheduled-classes.reducers';
import { 
  ClassStatusUpdateCancelled,  ClassStatusUpdateSubmitted
 } from '../../../classes-state/scheduled-classes.actions';

@Component({
  selector: 'app-edit-class-status-form',
  standalone: false,
  templateUrl: './edit-class-status-form.component.html',
  styleUrl: './edit-class-status-form.component.css'
})
export class EditClassStatusFormComponent implements OnInit {
  
  @Input() scheduledClass: ScheduledClassModel;
  @Output() closeFormEvent = new EventEmitter<boolean>();

  classStatus: string | null = null;
  teacherNotes = '';
  classContent = '';
  // Must match the <option> values in the template.
  private readonly selectableStatuses = [
    'scheduled', 'completed', 'cancelled', 'same_day_cancellation'
  ];

  constructor(
    private store: Store<ScheduledClassesState>
  ) { }

  ngOnInit(): void {
    const sc = this.scheduledClass;

    // A status that isn't in the dropdown (e.g. cancellation_request) is left
    // empty, so the user has to choose one instead of silently resubmitting it.
    this.classStatus = this.selectableStatuses.includes(sc.class_status)
      ? sc.class_status
      : null;
    this.teacherNotes = sc.teacher_notes ?? '';
    this.classContent = sc.class_content ?? '';
  }

  onSubmitClassStatusUpdate(form: NgForm) {
    if (form.invalid) {
      this.store.dispatch(new ClassStatusUpdateCancelled({err: {
        error: {
          message: "The form values were not properly filled in!"
        }
      }} ));
      form.reset();
      this.closeFormEvent.emit(false);
      return;
    }

    let submissionForm: ModifyClassStatusModel = {
      id: this.scheduledClass.id,
      class_status: form.value.class_status,
      teacher_notes: form.value.teacher_notes || '',
      class_content: form.value.class_content || ''
    }
    this.store.dispatch(new ClassStatusUpdateSubmitted(
      { scheduledClass: submissionForm }
    ));
    form.resetForm();
    this.closeFormEvent.emit(false);
  }

}
