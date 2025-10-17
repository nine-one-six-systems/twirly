import * as THREE from 'three';

export class SceneManager {
    constructor() {
        this.scene = null;
        this.ambientLight = null;
        this.directionalLight = null;
        this.lights = [];
    }

    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x0a0a0a, 0.0015);
        
        // Setup lighting
        this.setupLighting();
        
        return this.scene;
    }

    setupLighting() {
        // Ambient light
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(this.ambientLight);
        
        // Main directional light
        this.directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
        this.directionalLight.position.set(50, 100, 50);
        this.directionalLight.castShadow = true;
        this.directionalLight.shadow.camera.near = 0.1;
        this.directionalLight.shadow.camera.far = 200;
        this.directionalLight.shadow.camera.left = -100;
        this.directionalLight.shadow.camera.right = 100;
        this.directionalLight.shadow.camera.top = 100;
        this.directionalLight.shadow.camera.bottom = -100;
        this.scene.add(this.directionalLight);
        
        // Accent lights
        const purpleLight = new THREE.PointLight(0x916AFF, 0.3, 50);
        purpleLight.position.set(0, 20, 0);
        this.scene.add(purpleLight);
        this.lights.push(purpleLight);
        
        const cyanLight = new THREE.PointLight(0x4FC3F7, 0.2, 40);
        cyanLight.position.set(20, 15, 20);
        this.scene.add(cyanLight);
        this.lights.push(cyanLight);
    }

    updateLighting(intensity) {
        this.ambientLight.intensity = intensity * 0.4;
        this.directionalLight.intensity = intensity * 0.6;
    }

    addToScene(object) {
        this.scene.add(object);
    }

    removeFromScene(object) {
        this.scene.remove(object);
    }

    clear() {
        while(this.scene.children.length > 0) {
            this.scene.remove(this.scene.children[0]);
        }
    }

    getScene() {
        return this.scene;
    }
}
