import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

type PostStatus = 'published' | 'draft' | 'archived';

interface Post {
  id?: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  status: PostStatus;
}

@Component({
  selector: 'app-posts',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post.html',
  styleUrls: ['./post.scss'],
})
export class PostsComponent implements OnInit {
  posts: Post[] = [];
  filteredPosts: Post[] = [];

  searchTerm = '';

  isLoading = true;
  error: string | null = null;

  // Modal states
  showNewModal = false;
  showEditModal = false;
  showPreviewModal = false;

  isSaving = false;

  newPost: Post = this.emptyPost();
  editPost: Post = this.emptyPost();
  previewPost: Post | null = null;

  // Tag color mapping (same as original content)
  readonly tagColorMap: Record<string, string> = {
    '<h1>': 'tag-blue',
    '<p>': 'tag-green',
    '<a>': 'tag-red',
  };

  private readonly apiUrl = 'https://localhost:7090/api/Posts';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadPosts();
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private emptyPost(): Post {
    return {
      title: '',
      slug: '',
      description: '',
      content: '',
      status: 'draft',
    };
  }

  // Extract HTML tags from content (same logic as original)
  extractTags(content: string): string[] {
    if (!content) return [];
    
    const tags: Set<string> = new Set();
    
    // Check for common HTML tags
    if (content.includes('<h1>') || content.includes('<h1 ')) tags.add('<h1>');
    if (content.includes('<p>') || content.includes('<p ')) tags.add('<p>');
    if (content.includes('<a>') || content.includes('<a ')) tags.add('<a>');
    
    return Array.from(tags);
  }

  tagClass(tag: string): string {
    return this.tagColorMap[tag] ?? 'tag-neutral';
  }

  statusClass(status: string): string {
    return `status-${status.toLowerCase()}`;
  }

  // ============================================
  // DATA LOADING
  // ============================================

  loadPosts(): void {
    this.isLoading = true;

    this.http.get<Post[]>(this.apiUrl).subscribe({
      next: data => {
        this.posts = data;
        this.filteredPosts = data;
        this.isLoading = false;
      },
      error: err => {
        console.error(err);
        this.error = 'Failed to load posts.';
        this.isLoading = false;
      },
    });
  }

  // ============================================
  // SEARCH FUNCTIONALITY
  // ============================================

  onSearchChange(): void {
    const query = this.searchTerm.trim().toLowerCase();

    if (!query) {
      this.filteredPosts = this.posts;
      return;
    }

    this.filteredPosts = this.posts.filter(post =>
      post.title.toLowerCase().startsWith(query)
    );
  }

  // NEW POST MODAL

  openNewModal(): void {
    this.newPost = this.emptyPost();
    this.showNewModal = true;
  }

  closeNewModal(): void {
    this.showNewModal = false;
  }

  saveNewPost(): void {
    if (!this.newPost.title || !this.newPost.slug) {
      alert('Title and slug are required.');
      return;
    }

    this.isSaving = true;

    this.http.post<Post>(this.apiUrl, this.newPost).subscribe({
      next: created => {
        this.posts = [created, ...this.posts];
        this.filteredPosts = [...this.posts];
        this.isSaving = false;
        this.showNewModal = false;
      },
      error: err => {
        console.error(err);
        this.isSaving = false;
        alert('Failed to save post.');
      },
    });
  }

  // EDIT POST MODAL

  openEditModal(post: Post): void {
    this.editPost = { ...post };
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
  }

  saveEditPost(): void {
    if (!this.editPost.id) return;

    this.isSaving = true;

    this.http
      .put(`${this.apiUrl}/${this.editPost.id}`, this.editPost)
      .subscribe({
        next: () => {
          const index = this.posts.findIndex(p => p.id === this.editPost.id);
          if (index !== -1) {
            this.posts[index] = { ...this.editPost };
          }
          this.filteredPosts = [...this.posts];
          this.isSaving = false;
          this.showEditModal = false;
        },
        error: err => {
          console.error(err);
          this.isSaving = false;
          alert('Failed to update post.');
        },
      });
  }

  // PREVIEW MODAL

  openPreview(post: Post): void {
    this.previewPost = post;
    this.showPreviewModal = true;
  }

  closePreview(): void {
    this.previewPost = null;
    this.showPreviewModal = false;
  }
}