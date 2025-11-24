import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

type PageStatus = 'published' | 'draft' | 'archived';

interface Page {
  id: string;
  title: string;
  slug: string;
  description?: string;
  status: PageStatus;
  content?: string;
  tags: string[];
}

@Component({
  selector: 'app-pages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pages.html',
  styleUrls: ['./pages.scss'],
})
export class PagesComponent implements OnInit {
  pages: Page[] = [];
  isLoading = true;
  error: string | null = null;

  // Search functionality
  searchTerm = '';

  // Tag color mapping (same as original content)
  readonly tagColorMap: Record<string, string> = {
    '<h1>': 'tag-blue',
    '<p>': 'tag-green',
    '<a>': 'tag-red',
  };

  private apiUrl = 'https://localhost:7090/api/Pages';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadPages();
  }

  get filteredPages(): Page[] {
    const query = this.searchTerm.trim().toLowerCase();

    if (!query) {
      return this.pages;
    }

    return this.pages.filter((page) => {
      return (
        page.title.toLowerCase().startsWith(query)
      );
    });
  }

  loadPages(): void {
    this.isLoading = true;
    this.error = null;

    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        console.log('Pages from API:', data);
        
        // Map API data to our Page interface with tags
        this.pages = Array.isArray(data) ? data.map(page => ({
          ...page,
          tags: this.extractTags(page.content || '')
        })) : [];
        
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Pages API error:', err);
        this.error = 'Failed to load pages.';
        this.isLoading = false;
      }
    });
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  // Extract HTML tags from content (same logic as original)
  private extractTags(content: string): string[] {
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

  statusClass(status: PageStatus): string {
    return `status-${status.toLowerCase()}`;
  }

  // ============================================
  // ACTIONS
  // ============================================

  createPage() {
    console.log('Create new page');
    // Navigate to create page form or open modal
  }

  editPage(page: Page) {
    console.log('Edit page:', page);
    // Navigate to edit page form or open modal
  }

  previewPage(page: Page) {
    console.log('Preview page:', page);
    // Open preview modal or navigate to preview
  }
}