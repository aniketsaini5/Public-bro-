import { Component, inject, signal, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AdminService, User } from '../../services/admin.service';
import { RemediService } from '../../services/remedi.service';
import { ArticleService } from '../../services/article.service';
import { CardComponent, LoadingComponent, ErrorComponent } from '../../shared';
import { Remedy, Article, PaginatedResponse } from '../../services/api.models';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, ReactiveFormsModule, CardComponent, LoadingComponent, ErrorComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly remediService = inject(RemediService);
  private readonly articleService = inject(ArticleService);
  private readonly formBuilder = inject(FormBuilder);

  // UI State
  protected readonly activeTab = signal<'users' | 'remedies' | 'articles'>('users');
  protected readonly isLoading = signal(false);
  protected readonly error = signal<string | null>(null);

  // Users
  protected readonly users = signal<User[]>([]);

  // Remedies
  protected readonly remedies = signal<Remedy[]>([]);
  protected readonly showRemediForm = signal(false);
  protected readonly remediForm = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    benefits: ['', Validators.required],
    dosage: ['', Validators.required],
    tags: ['', Validators.required],
  });

  // Articles
  protected readonly articles = signal<Article[]>([]);
  protected readonly showArticleForm = signal(false);
  protected readonly articleForm = this.formBuilder.nonNullable.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    category: ['', Validators.required],
    content: ['', Validators.required],
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  // Load users
  protected loadUsers(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.adminService.getAllUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Failed to load users');
        this.isLoading.set(false);
      },
    });
  }

  // Load remedies
  protected loadRemedies(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.remediService.getRemedies().subscribe({
      next: (response: PaginatedResponse<Remedy>) => {
        this.remedies.set(response.items);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Failed to load remedies');
        this.isLoading.set(false);
      },
    });
  }

  // Load articles
  protected loadArticles(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.articleService.getArticles().subscribe({
      next: (response: PaginatedResponse<Article>) => {
        this.articles.set(response.items);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set('Failed to load articles');
        this.isLoading.set(false);
      },
    });
  }

  // Tab switching
  protected switchTab(tab: 'users' | 'remedies' | 'articles'): void {
    this.activeTab.set(tab);
    this.error.set(null);

    if (tab === 'users') {
      this.loadUsers();
    } else if (tab === 'remedies') {
      this.loadRemedies();
    } else if (tab === 'articles') {
      this.loadArticles();
    }
  }

  // Delete user
  protected deleteUser(id: string): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.adminService.deleteUser(id).subscribe({
        next: () => {
          this.users.update((users) => users.filter((u) => u.id !== id));
        },
        error: () => {
          this.error.set('Failed to delete user');
        },
      });
    }
  }

  // Create/Update Remedi
  protected saveRemedi(): void {
    if (this.remediForm.invalid) {
      return;
    }

    const value = this.remediForm.getRawValue();
    this.isLoading.set(true);

    this.remediService
      .createRemedi({
        name: value.name,
        benefits: value.benefits.split(',').map((b) => b.trim()),
        dosage: value.dosage,
        tags: value.tags.split(',').map((t) => t.trim()),
      })
      .subscribe({
        next: () => {
          this.remediForm.reset();
          this.showRemediForm.set(false);
          this.loadRemedies();
        },
        error: () => {
          this.error.set('Failed to save remedy');
          this.isLoading.set(false);
        },
      });
  }

  // Delete Remedi
  protected deleteRemedi(id: string): void {
    if (confirm('Are you sure you want to delete this remedy?')) {
      this.remediService.deleteRemedi(id).subscribe({
        next: () => {
          this.remedies.update((remedies) => remedies.filter((r) => r.id !== id));
        },
        error: () => {
          this.error.set('Failed to delete remedy');
        },
      });
    }
  }

  // Create/Update Article
  protected saveArticle(): void {
    if (this.articleForm.invalid) {
      return;
    }

    const value = this.articleForm.getRawValue();
    this.isLoading.set(true);

    this.articleService
      .createArticle({
        title: value.title,
        author: value.author,
        category: value.category,
        content: value.content,
      })
      .subscribe({
        next: () => {
          this.articleForm.reset();
          this.showArticleForm.set(false);
          this.loadArticles();
        },
        error: () => {
          this.error.set('Failed to save article');
          this.isLoading.set(false);
        },
      });
  }

  // Delete Article
  protected deleteArticle(id: string): void {
    if (confirm('Are you sure you want to delete this article?')) {
      this.articleService.deleteArticle(id).subscribe({
        next: () => {
          this.articles.update((articles) => articles.filter((a) => a.id !== id));
        },
        error: () => {
          this.error.set('Failed to delete article');
        },
      });
    }
  }

  // Retry loading
  protected retryLoad(): void {
    this.error.set(null);
    if (this.activeTab() === 'users') {
      this.loadUsers();
    } else if (this.activeTab() === 'remedies') {
      this.loadRemedies();
    } else if (this.activeTab() === 'articles') {
      this.loadArticles();
    }
  }
}
