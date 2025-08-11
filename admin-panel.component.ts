import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ContentService } from '../../services/content.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './admin-panel.component.html',
  styleUrls: ['./admin-panel.component.css'],
})
export class AdminPanelComponent implements OnInit {
  movies: any[] = [];
  newMovie = {
    title: '',
    description: '',
    image: null as File | null,
    video: null as File | null,
    releaseDate: '',
    characters: [] as string[],
    category: 'trending',
    rating: 0,
    isPremium: false,
    amount: ''
  };
  editingMovie: any = null;
  error = '';

  constructor(
    private contentService: ContentService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadMovies();
  }

  loadMovies() {
    this.contentService.content$.subscribe({
      next: (movies) => {
        this.movies = movies;
      },
      error: (err) => {
        this.error = 'Failed to load movies: ' + (err.error?.message || err.message);
      }
    });
  }

  onFileChange(event: any, type: 'image' | 'video') {
    const file = event.target.files[0];
    if (file) {
      const validImageTypes = ['image/jpeg', 'image/png'];
      const validVideoTypes = ['video/mp4'];
      if (type === 'image' && !validImageTypes.includes(file.type)) {
        this.error = 'Image must be a jpg, jpeg, or png file';
        return;
      }
      if (type === 'video' && !validVideoTypes.includes(file.type)) {
        this.error = 'Video must be an mp4 file';
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        this.error = 'File size must be less than 100MB';
        return;
      }
      this.newMovie[type] = file;
      this.error = '';
    }
  }

  onEditFileChange(event: any, type: 'image' | 'video') {
    const file = event.target.files[0];
    if (file) {
      const validImageTypes = ['image/jpeg', 'image/png'];
      const validVideoTypes = ['video/mp4'];
      if (type === 'image' && !validImageTypes.includes(file.type)) {
        this.error = 'Image must be a jpg, jpeg, or png file';
        return;
      }
      if (type === 'video' && !validVideoTypes.includes(file.type)) {
        this.error = 'Video must be an mp4 file';
        return;
      }
      if (file.size > 100 * 1024 * 1024) {
        this.error = 'File size must be less than 100MB';
        return;
      }
      this.editingMovie[type] = file;
      this.error = '';
    }
  }

  addMovie() {
    this.error = '';
    if (!this.newMovie.title || !this.newMovie.description || !this.newMovie.image || !this.newMovie.video || !this.newMovie.releaseDate) {
      this.error = 'Please provide title, description, image file, video file, and release date';
      return;
    }
    const formData = new FormData();
    formData.append('title', this.newMovie.title);
    formData.append('description', this.newMovie.description);
    formData.append('releaseDate', this.newMovie.releaseDate);
    formData.append('category', this.newMovie.category);
    formData.append('rating', this.newMovie.rating.toString());
    formData.append('isPremium', this.newMovie.isPremium.toString());
    if (this.newMovie.amount) {
      formData.append('amount', this.newMovie.amount);
    }
    if (this.newMovie.characters.length) {
      formData.append('characters', JSON.stringify(this.newMovie.characters.filter((c: string) => c)));
    }
    formData.append('image', this.newMovie.image!);
    formData.append('video', this.newMovie.video!);

    // Log FormData entries for debugging using get()
    const formDataEntries: { [key: string]: any } = {
      title: formData.get('title'),
      description: formData.get('description'),
      releaseDate: formData.get('releaseDate'),
      category: formData.get('category'),
      rating: formData.get('rating'),
      isPremium: formData.get('isPremium'),
      amount: formData.get('amount'),
      characters: formData.get('characters'),
      image: formData.get('image') ? '[File: image]' : null,
      video: formData.get('video') ? '[File: video]' : null,
    };
    console.log('FormData being sent:', formDataEntries);

    this.contentService.addContent(formData).subscribe({
      next: () => {
        this.resetForm();
        this.loadMovies();
      },
      error: (err) => {
        this.error = err.error?.message || 'Error adding movie';
        if (err.error?.details) {
          this.error += `: ${err.error.details}`;
        }
      },
    });
  }

  editMovie(movie: any) {
    this.editingMovie = {
      ...movie,
      image: null,
      video: null,
      characters: movie.characters || [],
      isPremium: movie.isPremium || false,
      amount: movie.amount || '',
      releaseDate: movie.releaseDate ? movie.releaseDate.split('T')[0] : ''
    };
  }

  updateMovie() {
    if (!this.editingMovie) return;
    this.error = '';
    if (!this.editingMovie.title || !this.editingMovie.description || !this.editingMovie.releaseDate) {
      this.error = 'Please provide title, description, and release date';
      return;
    }
    const formData = new FormData();
    formData.append('title', this.editingMovie.title);
    formData.append('description', this.editingMovie.description);
    formData.append('releaseDate', this.editingMovie.releaseDate);
    formData.append('category', this.editingMovie.category);
    formData.append('rating', this.editingMovie.rating.toString());
    formData.append('isPremium', this.editingMovie.isPremium.toString());
    if (this.editingMovie.amount) {
      formData.append('amount', this.editingMovie.amount);
    }
    if (this.editingMovie.characters.length) {
      formData.append('characters', JSON.stringify(this.editingMovie.characters.filter((c: string) => c)));
    }
    if (this.editingMovie.image) {
      formData.append('image', this.editingMovie.image);
    }
    if (this.editingMovie.video) {
      formData.append('video', this.editingMovie.video);
    }

    this.contentService.updateContent(this.editingMovie._id, formData).subscribe({
      next: () => {
        this.editingMovie = null;
        this.loadMovies();
      },
      error: (err) => {
        this.error = err.error?.message || 'Error updating movie';
      },
    });
  }

  deleteMovie(id: string) {
    if (confirm('Are you sure you want to delete this movie?')) {
      this.contentService.deleteContent(id).subscribe({
        next: () => {
          this.loadMovies();
        },
        error: (err) => {
          this.error = err.error?.message || 'Error deleting movie';
        },
      });
    }
  }

  resetForm() {
    this.newMovie = {
      title: '',
      description: '',
      image: null,
      video: null,
      releaseDate: '',
      characters: [],
      category: 'trending',
      rating: 0,
      isPremium: false,
      amount: ''
    };
    this.error = '';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}