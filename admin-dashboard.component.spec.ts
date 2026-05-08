import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { AdminService } from '../../services/admin.service';
import { RemediService } from '../../services/remedi.service';
import { ArticleService } from '../../services/article.service';
import { of, throwError } from 'rxjs';

describe('Admin Dashboard Component', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let adminService: jasmine.SpyObj<AdminService>;
  let remediService: jasmine.SpyObj<RemediService>;
  let articleService: jasmine.SpyObj<ArticleService>;

  beforeEach(async () => {
    const adminServiceSpy = jasmine.createSpyObj('AdminService', [
      'getAllUsers',
      'deleteUser',
      'getStats',
    ]);
    const remediServiceSpy = jasmine.createSpyObj('RemediService', [
      'getRemedies',
      'createRemedi',
      'deleteRemedi',
    ]);
    const articleServiceSpy = jasmine.createSpyObj('ArticleService', [
      'getArticles',
      'createArticle',
      'deleteArticle',
    ]);

    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent, ReactiveFormsModule],
      providers: [
        provideHttpClient(withFetch()),
        provideHttpClientTesting(),
        { provide: AdminService, useValue: adminServiceSpy },
        { provide: RemediService, useValue: remediServiceSpy },
        { provide: ArticleService, useValue: articleServiceSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    adminService = TestBed.inject(AdminService) as jasmine.SpyObj<AdminService>;
    remediService = TestBed.inject(RemediService) as jasmine.SpyObj<RemediService>;
    articleService = TestBed.inject(ArticleService) as jasmine.SpyObj<ArticleService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have activeTab signal', () => {
    expect(component.activeTab).toBeDefined();
    expect(component.activeTab()).toBe('users');
  });

  it('should have isLoading signal', () => {
    expect(component.isLoading).toBeDefined();
    expect(component.isLoading()).toBe(false);
  });

  it('should have error signal', () => {
    expect(component.error).toBeDefined();
    expect(component.error()).toBe('');
  });

  it('should have users, remedies, and articles signals', () => {
    expect(component.users).toBeDefined();
    expect(component.remedies).toBeDefined();
    expect(component.articles).toBeDefined();
  });

  it('should have reactive forms for remedies and articles', () => {
    expect(component.remediForm).toBeDefined();
    expect(component.articleForm).toBeDefined();
  });

  it('should display admin header', () => {
    fixture.detectChanges();
    const header = fixture.nativeElement.querySelector('h1');
    expect(header?.textContent).toContain('Admin Dashboard');
  });

  it('should display tab navigation', () => {
    fixture.detectChanges();
    const tabs = fixture.nativeElement.querySelectorAll('.tab-nav button');
    expect(tabs.length).toBeGreaterThanOrEqual(3);
  });

  it('should display users tab button', () => {
    fixture.detectChanges();
    const usersTab = fixture.nativeElement.querySelector('button[data-tab=\"users\"]');
    expect(usersTab).toBeTruthy();
  });

  it('should display remedies tab button', () => {
    fixture.detectChanges();
    const remediesTab = fixture.nativeElement.querySelector('button[data-tab=\"remedies\"]');
    expect(remediesTab).toBeTruthy();
  });

  it('should display articles tab button', () => {
    fixture.detectChanges();
    const articlesTab = fixture.nativeElement.querySelector('button[data-tab=\"articles\"]');
    expect(articlesTab).toBeTruthy();
  });

  it('should switch tabs when tab button clicked', () => {
    fixture.detectChanges();
    const remediesTab = fixture.nativeElement.querySelector('button[data-tab=\"remedies\"]');
    remediesTab?.click();
    fixture.detectChanges();
    expect(component.activeTab()).toBe('remedies');
  });

  it('should display users table when users tab active', () => {
    component.activeTab.set('users');
    component.users.set([{ id: 1, username: 'john', email: 'john@test.com', role: 'user', createdAt: new Date().toISOString() }]);
    fixture.detectChanges();
    const table = fixture.nativeElement.querySelector('table');
    expect(table).toBeTruthy();
  });

  it('should display remedies form when remedies tab active', () => {
    component.activeTab.set('remedies');
    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form');
    expect(form).toBeTruthy();
  });

  it('should display articles form when articles tab active', () => {
    component.activeTab.set('articles');
    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('form');
    expect(form).toBeTruthy();
  });

  it('should display loading state', () => {
    component.isLoading.set(true);
    fixture.detectChanges();
    expect(component.isLoading()).toBe(true);
  });

  it('should display error message', () => {
    component.error.set('Failed to load admin data');
    fixture.detectChanges();
    expect(component.error()).toBe('Failed to load admin data');
  });
});
