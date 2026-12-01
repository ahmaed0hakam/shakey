import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, inject } from '@angular/core';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PLANET_CONFIGS, THREE_JS_CONFIG as CFG } from '../shared/constants/planet.constants';
import { QuakeData } from '../shared/interfaces/planet.interface';
import { PlanetUtilityService } from '../shared/services/planet-utility.service';

@Component({
  selector: 'app-earthquake-visualizer',
  templateUrl: './earthquake-visualizer.component.html',
  styleUrl: './earthquake-visualizer.component.sass'
})
export class EarthquakeVisualizerComponent implements OnChanges, AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer', { static: true }) private canvasContainer!: ElementRef<HTMLElement>;

  @Input() planet = '';
  @Input() quakesData: QuakeData[] = [];
  @Input() selectedId: number | null = null;
  @Output() markerSelect = new EventEmitter<QuakeData>();

  ready = false;
  failed = false;

  private readonly zone = inject(NgZone);
  private readonly utility = inject(PlanetUtilityService);
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(CFG.CAMERA.FOV, 1, CFG.CAMERA.NEAR, CFG.CAMERA.FAR);
  private renderer?: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private globe?: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  private markerTexture?: THREE.Texture;
  private markers: THREE.Sprite[] = [];
  private resizeObserver?: ResizeObserver;
  private cameraTween?: gsap.core.Tween;
  private fitDistance = 0;
  private pointerDown: { x: number; y: number } | null = null;
  private destroyed = false;

  private get radius(): number {
    return PLANET_CONFIGS[this.planet]?.radius ?? 5;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.renderer) return;
    if (changes['quakesData']) this.buildMarkers();
    if (changes['selectedId']) this.onSelectionChange();
  }

  ngAfterViewInit(): void {
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // Deferred: the view has already been checked in this pass.
      queueMicrotask(() => this.zone.run(() => (this.failed = true)));
      return;
    }
    // Rendering and pointer tracking never need change detection.
    this.zone.runOutsideAngular(() => {
      this.initScene();
      this.buildMarkers();
      this.renderer!.setAnimationLoop((time) => this.render(time));
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.resizeObserver?.disconnect();
    this.cameraTween?.kill();
    this.renderer?.setAnimationLoop(null);
    this.controls?.dispose();
    this.markers.forEach((marker) => marker.material.dispose());
    this.markerTexture?.dispose();
    this.globe?.geometry.dispose();
    this.globe?.material.map?.dispose();
    this.globe?.material.dispose();
    this.renderer?.dispose();
    // Browsers cap live WebGL contexts, so release it when switching planets.
    this.renderer?.forceContextLoss();
  }

  private initScene(): void {
    const renderer = this.renderer!;
    const container = this.canvasContainer.nativeElement;
    const canvas = renderer.domElement;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(canvas);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.autoRotate = !this.reducedMotion;
    this.controls.autoRotateSpeed = 0.5;
    this.controls.addEventListener('start', () => {
      this.controls.autoRotate = false;
      this.cameraTween?.kill();
    });

    // Lights travel with the camera so the visible side is always lit, with shading at the edge.
    const key = new THREE.DirectionalLight(0xffffff, CFG.LIGHTING.KEY);
    key.position.set(-6, 6, 4);
    this.camera.add(key);
    this.scene.add(this.camera, new THREE.AmbientLight(0xffffff, CFG.LIGHTING.AMBIENT));

    this.globe = new THREE.Mesh(
      new THREE.SphereGeometry(this.radius, 96, 64),
      new THREE.MeshStandardMaterial({ roughness: 1, color: 0x888888 })
    );
    this.scene.add(this.globe);
    this.markerTexture = createMarkerTexture();
    void this.loadTextures();

    canvas.addEventListener('pointerdown', (e) => {
      this.pointerDown = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
    });
    canvas.addEventListener('pointerup', (e) => this.onPointerUp(e));
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && !e.buttons) {
        canvas.style.cursor = this.pickMarker(e) ? 'pointer' : '';
      }
    });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
  }

  private async loadTextures(): Promise<void> {
    const config = PLANET_CONFIGS[this.planet];
    const original = config?.texturePath ?? `assets/images/${this.planet}.jpg`;
    const [low, high] = config?.textures ?? [original, null];

    if (!(await this.applyTexture(low)) && low !== original) await this.applyTexture(original);
    if (this.destroyed) return;
    this.zone.run(() => (this.ready = true));

    // Phones keep the small texture: less data, and well inside GPU limits.
    const wantsHigh = window.matchMedia('(min-width: 821px)').matches && this.renderer!.capabilities.maxTextureSize >= 4096;
    if (high && wantsHigh) await this.applyTexture(high);
  }

  private async applyTexture(url: string): Promise<boolean> {
    try {
      const texture = await new THREE.TextureLoader().loadAsync(url);
      if (this.destroyed || !this.globe) {
        texture.dispose();
        return false;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, this.renderer!.capabilities.getMaxAnisotropy());
      const material = this.globe.material;
      material.map?.dispose();
      material.map = texture;
      material.color.set(0xffffff);
      material.needsUpdate = true;
      return true;
    } catch (error) {
      console.error(`Could not load texture ${url}:`, error);
      return false;
    }
  }

  private buildMarkers(): void {
    this.markers.forEach((marker) => {
      this.scene.remove(marker);
      marker.material.dispose();
    });
    this.markers = (this.quakesData ?? []).map((quake) => {
      const marker = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: this.markerTexture, depthTest: false, depthWrite: false })
      );
      const { x, y, z } = this.utility.latLongToSpherical(quake.lat, quake.long, this.radius * 1.015);
      marker.position.set(x, y, z);
      marker.scale.setScalar(CFG.MARKER.SIZE);
      marker.userData = { quake };
      this.scene.add(marker);
      return marker;
    });
  }

  private onSelectionChange(): void {
    const marker = this.markers.find((m) => m.userData['quake'].id === this.selectedId);
    if (marker) {
      this.focusOn(marker.position);
    } else {
      this.cameraTween?.kill();
    }
  }

  /** Swings the camera around the globe until the point faces the viewer. */
  private focusOn(point: THREE.Vector3): void {
    this.controls.autoRotate = false;
    this.cameraTween?.kill();

    const from = new THREE.Spherical().setFromVector3(this.camera.position);
    const to = new THREE.Spherical().setFromVector3(point);
    const turn = THREE.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, Math.PI * 2) - Math.PI;
    const target = {
      theta: from.theta + turn,
      phi: to.phi,
      radius: Math.max(this.fitDistance * CFG.FOCUS_DISTANCE, this.controls.minDistance)
    };
    this.zone.runOutsideAngular(() => {
      this.cameraTween = gsap.to(from, {
        ...target,
        duration: this.reducedMotion ? 0 : 1.1,
        ease: 'power3.inOut',
        onUpdate: () => {
          this.camera.position.setFromSpherical(from);
        }
      });
    });
  }

  private onPointerUp(event: PointerEvent): void {
    const start = this.pointerDown;
    this.pointerDown = null;
    if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return;
    const quake = this.pickMarker(event);
    if (quake) this.zone.run(() => this.markerSelect.emit(quake));
  }

  /** False for markers hidden behind the globe's horizon. */
  private isFacing(marker: THREE.Sprite): boolean {
    return marker.position.dot(this.camera.position) > this.radius * this.radius;
  }

  /** Nearest visible marker within a finger-sized radius of the pointer. */
  private pickMarker(event: PointerEvent): QuakeData | null {
    const rect = this.renderer!.domElement.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    let best: QuakeData | null = null;
    let bestDistance = CFG.TAP_RADIUS;
    const projected = new THREE.Vector3();

    for (const marker of this.markers) {
      if (!this.isFacing(marker)) continue;
      projected.copy(marker.position).project(this.camera);
      const distance = Math.hypot(
        ((projected.x + 1) / 2) * rect.width - px,
        ((1 - projected.y) / 2) * rect.height - py
      );
      if (distance < bestDistance) {
        bestDistance = distance;
        best = marker.userData['quake'];
      }
    }
    return best;
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvasContainer.nativeElement;
    if (!width || !height) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer!.setSize(width, height);

    // Distance at which the whole globe fits the narrower side.
    const vertical = THREE.MathUtils.degToRad(CFG.CAMERA.FOV) / 2;
    const half = Math.min(vertical, Math.atan(Math.tan(vertical) * this.camera.aspect));
    const fit = (this.radius * CFG.FIT) / Math.sin(half);
    const zoom = this.fitDistance ? this.camera.position.length() / this.fitDistance : 1;
    this.fitDistance = fit;
    this.controls.minDistance = this.radius * CFG.MIN_DISTANCE;
    this.controls.maxDistance = fit * 1.6;

    if (this.camera.position.lengthSq() === 0) this.camera.position.set(0, 0, 1);
    this.camera.position.setLength(fit * zoom);
    this.renderer!.render(this.scene, this.camera);
  }

  private render(time: number): void {
    const pulse = this.reducedMotion ? 1 : 1 + 0.15 * Math.sin(time / 220);
    for (const marker of this.markers) {
      marker.visible = this.isFacing(marker);
      const selected = marker.userData['quake'].id === this.selectedId;
      marker.scale.setScalar(selected ? CFG.MARKER.SELECTED_SIZE * pulse : CFG.MARKER.SIZE);
    }
    this.controls.update();
    this.renderer!.render(this.scene, this.camera);
  }
}

/** Red dot edged in white on a dark disc, so it reads on both pale and red surfaces. */
function createMarkerTexture(): THREE.Texture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const disc = (radius: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  disc(62, 'rgb(6 9 11 / 60%)');
  disc(40, '#fff');
  disc(30, CFG.MARKER.COLOR);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
