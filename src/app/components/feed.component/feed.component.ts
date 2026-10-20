import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from '../../services/post.service';
import {PostItemComponent} from '../post-item.component/post-item.component';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, PostItemComponent],
  templateUrl: './feed.component.html',
  styleUrls: ['./feed.component.css']
})
export class FeedComponent implements OnInit {
  protected postService = inject(PostService);

  currentSort = signal<string>('hot');

  ngOnInit(): void {
    this.loadPosts();
  }

  setSort(sort: string): void {
    this.currentSort.set(sort);
    this.loadPosts();
  }

  loadPosts(): void {
    this.postService.getPosts(this.currentSort()).subscribe();
  }
}
