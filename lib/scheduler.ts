// Tip za jednu pesmu/džingl
export interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  type: 'music' | 'jingle';
}

// Klasa za upravljanje playlistom
export class RadioScheduler {
  private playlist: Track[] = [];
  private jingles: Track[] = [];
  private currentIndex: number = 0;
  private jingleInterval: number = 3; // Džingl posle svake 3 pesme
  private songsSinceJingle: number = 0; // ← NOVO: broji pesme od poslednjeg džingla
  private totalSongsPlayed: number = 0;
  private history: Track[] = []; // Istorija reprodukovanih pesama
  private maxHistorySize: number = 50;

  constructor(
    musicTracks: Track[],
    jingles: Track[],
    jingleInterval: number = 3
  ) {
    this.playlist = this.shuffle([...musicTracks]);
    this.jingles = jingles;
    this.jingleInterval = jingleInterval;
    console.log('📻 Scheduler initialized with', this.playlist.length, 'tracks');
  }

  // Uzmi sledeću pesmu/džingl
  getNextTrack(): Track {
    let track: Track;

    // Da li je vreme za džingl?
    if (this.songsSinceJingle >= this.jingleInterval && this.songsSinceJingle > 0) {
      // Uzmi random džingl
      track = this.jingles[Math.floor(Math.random() * this.jingles.length)];
      console.log('🎙️ Playing jingle:', track.title);
      this.songsSinceJingle = 0; // ← RESETUJ counter
    } else {
      // Regularna pesma
      track = this.playlist[this.currentIndex];
      console.log(`🎵 Playing track ${this.currentIndex + 1}/${this.playlist.length}:`, track.title);

      // Pomeri index na sledeću pesmu
      this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
      this.songsSinceJingle++; // ← POVEĆAJ counter pesama
      this.totalSongsPlayed++;

      // Kada se playlist završi (index se vratio na 0), ponovo ga izmešaj
      if (this.currentIndex === 0) {
        console.log('🔄 Playlist završen! Mešam i krećem ispočetka...');
        this.playlist = this.shuffle(this.playlist);
      }
    }

    // Dodaj u istoriju
    this.addToHistory(track);

    return track;
  }

  // Vrati prethodnu pesmu
  getPreviousTrack(): Track | null {
    // Proveri da li ima prethodnih pesama u istoriji (min 2, jer je poslednja trenutna)
    if (this.history.length < 2) {
      console.log('⏮️ Nema prethodnih pesama');
      return null;
    }

    // Ukloni trenutnu pesmu iz istorije
    this.history.pop();

    // Uzmi prethodnu
    const previousTrack = this.history[this.history.length - 1];
    console.log('⏮️ Going back to:', previousTrack.title);

    // Ažuriraj index i countere ako je regularna pesma (ne džingl)
    if (previousTrack.type === 'music') {
      const indexInPlaylist = this.playlist.findIndex(t => t.id === previousTrack.id);
      if (indexInPlaylist !== -1) {
        this.currentIndex = indexInPlaylist;
        if (this.totalSongsPlayed > 0) {
          this.totalSongsPlayed--;
        }
        if (this.songsSinceJingle > 0) {
          this.songsSinceJingle--;
        }
      }
    }

    return previousTrack;
  }

  // Dodaj pesmu u istoriju
  private addToHistory(track: Track): void {
    this.history.push(track);

    // Ograniči veličinu istorije
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    }
  }

  // Mešanje niza (Fisher-Yates shuffle)
  private shuffle(array: Track[]): Track[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Reset brojača
  reset(): void {
    this.currentIndex = 0;
    this.songsSinceJingle = 0;
    this.totalSongsPlayed = 0;
    this.history = [];
    this.playlist = this.shuffle(this.playlist);
    console.log('🔄 Scheduler reset');
  }

  // Proveri da li ima prethodnih pesama
  hasPrevious(): boolean {
    return this.history.length >= 2;
  }

  // Debug info
  getDebugInfo(): string {
    return `Index: ${this.currentIndex}/${this.playlist.length}, Songs: ${this.totalSongsPlayed}, Since jingle: ${this.songsSinceJingle}`;
  }
}
