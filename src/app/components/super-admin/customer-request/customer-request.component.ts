import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService, type HelpVideo } from '../../../services/admin.service';
import { AlertService } from '../../../services/alert.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { interval } from 'rxjs';
import { Router } from '@angular/router';


@Component({
  selector: 'app-customer-request',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './customer-request.component.html',
  styleUrl: './customer-request.component.scss'
})
export class CustomerRequestComponent {

  stats: any;
  todayDate: any = new Date();
  isModalOpen: boolean = false;
  isHelpVideoModalOpen = false;
  isHelpVideoSaving = false;
  users: any = [];
  helpVideos: HelpVideo[] = [];
  deletingHelpVideoId: number | null = null;
  helpVideoForm = { title: '', video_url: '' };
  deleteModal: boolean = false;
  id: Number = 0;
  searchTerm: any = '';
  filteredItems: any = [];
  currentUser: any = {};


  constructor(
    private service: AdminService,
    private alert: AlertService,
    private router: Router
  ) { }



  ngOnInit() {
    this.getRealTime();
    this.getAllFeatures()
    this.getHelpVideos();
  }

  getHelpVideos() {
    this.service.getHelpVideos((res: any) => {
      if (res?.status === 200 && Array.isArray(res.data)) {
        this.helpVideos = res.data;
      } else {
        if (res?.errorHandled) return;
        this.alert.error(res?.message || 'Unable to load help videos.');
      }
    });
  }

  openHelpVideoModal() {
    this.helpVideoForm = { title: '', video_url: '' };
    this.isHelpVideoModalOpen = true;
  }

  closeHelpVideoModal() {
    if (!this.isHelpVideoSaving) this.isHelpVideoModalOpen = false;
  }

  createHelpVideo() {
    const title = this.helpVideoForm.title.trim();
    const videoUrl = this.helpVideoForm.video_url.trim();
    if (!title || !videoUrl || this.isHelpVideoSaving) return;

    this.isHelpVideoSaving = true;
    this.service.createHelpVideo({ title, video_url: videoUrl }, (res: any) => {
      this.isHelpVideoSaving = false;
      if (res?.status === 200 || res?.status === 201) {
        this.alert.success(res.message || 'Help video added successfully.');
        this.closeHelpVideoModal();
        this.getHelpVideos();
      } else {
        if (res?.errorHandled) return;
        this.alert.error(res?.message || res?.error || 'Unable to add help video.');
      }
    });
  }

  deleteHelpVideo(video: HelpVideo) {
    if (this.deletingHelpVideoId !== null || !window.confirm(`Delete "${video.title}"?`)) return;

    const id = Number(video.id);
    this.deletingHelpVideoId = id;
    this.service.deleteHelpVideo(id, (res: any) => {
      this.deletingHelpVideoId = null;
      if (res?.status === 200) {
        this.helpVideos = this.helpVideos.filter(item => item.id !== video.id);
        this.alert.success(res.message || 'Help video deleted successfully.');
      } else {
        if (res?.errorHandled) return;
        this.alert.error(res?.message || res?.error || 'Unable to delete help video.');
      }
    });
  }

  getAllFeatures() {
    this.service.getAllRequests((res: any) => {
      if (res.status == 200) {
        this.users = res.data;
        this.filteredItems = [...this.users];
      } else {
        this.alert.error(res.message);
      }
    })
  }

  getRealTime() {
    interval(1000).subscribe(() => {
      this.todayDate = new Date();
    })
  }

  searchCustomers() {
    if (!this.searchTerm) {
      this.filteredItems = [...this.users];
      return;
    }
    this.filteredItems = this.users.filter((item: any) =>
      item.customer_name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
  viewDetails(user: any) {
    this.id = user.ticket_id;
    console.log(user);
    
    this.currentUser = user;
    this.deleteModal = true;
  }

  onClose() {
    this.deleteModal = false;

  }

  markAsResolved() {
    this.service.markAsResolvedByStatus(this.id, (res: any) => {
      if (res.status == 200) {
        this.alert.success(res.message);
        this.onClose();
        this.getAllFeatures();
      } else {
        this.alert.error(res.message);
      }
    })

  }

  onEdit(id: any) {
    this.router.navigate(['admin/edit-customer', id])
  }
}
