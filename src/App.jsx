import { useRef, useEffect } from "react";
import "./App.css";
import * as THREE from "three";

import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

function App() {
	const muterRef = useRef(false);
	const laguRef = useRef(null);
	const objRef = useRef(null);

	useEffect(() => {
		const mountNode = objRef.current;

		const scene = new THREE.Scene();
		const camera = new THREE.PerspectiveCamera(75, mountNode.clientWidth / mountNode.clientHeight, 0.1, 1000);
		camera.position.z = 5; // Jarak kamera ke objek

		// Tambahkan antialias agar tepian bedug tidak bergerigi (mulus)
		const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
		renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
		renderer.setPixelRatio(window.devicePixelRatio); // Penting untuk layar resolusi tinggi

		// Memaksa canvas mengikuti ukuran kontainer
		renderer.domElement.style.display = "block";
		renderer.domElement.style.width = "100%";
		renderer.domElement.style.height = "100%";
		mountNode.appendChild(renderer.domElement);

		// const controls = new OrbitControls(camera, renderer.domElement);
		// controls.enableDamping = true; // Memberikan efek pergerakan yang mulus (smooth)

		const ambientLight = new THREE.AmbientLight(0xffffff, 2);
		scene.add(ambientLight);

		const pointLight = new THREE.PointLight(0xffffff, 9);
		pointLight.position.set(5, 5, 5);
		scene.add(pointLight);

		const loader = new GLTFLoader();
		let bedug;

		loader.load(
			"/3d/bedug.glb",
			function (gltf) {
				bedug = gltf.scene;

				const box = new THREE.Box3().setFromObject(bedug);
				const center = box.getCenter(new THREE.Vector3());
				bedug.position.sub(center);

				// bedug.scale.set(2, 2, 2);

				scene.add(bedug);
			},
			undefined,
			function (error) {
				console.error("Gagal memuat model:", error);
			},
		);

		const handleResize = () => {
			if (mountNode) {
				camera.aspect = mountNode.clientWidth / mountNode.clientHeight;
				camera.updateProjectionMatrix();
				renderer.setSize(mountNode.clientWidth, mountNode.clientHeight);
			}
		};
		window.addEventListener("resize", handleResize);

		function animate() {
			if (bedug && muterRef.current) {
				bedug.rotation.y += 0.01;
			}
			// controls.update(); // Wajib dipanggil di dalam loop kalau enableDamping = true
			renderer.render(scene, camera);
		}
		renderer.setAnimationLoop(animate);

		return () => {
			// Cleanup menyeluruh
			window.removeEventListener("resize", handleResize);
			renderer.setAnimationLoop(null);
			renderer.dispose();
			if (mountNode && renderer.domElement) {
				mountNode.removeChild(renderer.domElement);
			}
		};
	}, []);

	const handleClickBedug = () => {
		muterRef.current = !muterRef.current;
		if (muterRef.current) {
			laguRef.current.play();
		} else {
			laguRef.current.pause();
		}
	};

	return (
		<main className="h-screen w-full  flex md:flex-row flex-col justify-center items-center bg-emerald-50  overflow-x-hidden md:px-12 p-5">
			<audio src="/audio/takbir(1).MP3" ref={laguRef} className="hidden" preload="auto" />
			<section id="3d" ref={objRef} className="flex-1 w-full h-full order-2 md:order-1 cursor-pointer relative " onClick={handleClickBedug}>
				<div className="absolute left-0 right-0 bottom-5 flex justify-center items-center">
					<p className="p-3 w-fit   bg-emerald-100 rounded-xl text-emerald-900 text-sm shadow-md">Klik buat mainin bedugnya 🥁</p>
				</div>
			</section>
			<section className="flex-1 text-center order-1 md:order-2  shadow-xl overflow-hidden rounded-md relative text-slate-800 bg-white h-fit">
				<div className="md:h-56 h-20 w-full overflow-hidden flex items-center">
					<img src="/bg.jpg" alt="Foto oleh Daniel Olah di Unsplash" className="w-full " />
				</div>
				<article className="p-8">
					<h1 className="font-bold text-4xl md:text-6xl text-green-900">عِيد مُبَارَك</h1>
					<h4 className="mt-5 text-sm md:text-base">Taqabbalallahu minna wa minkum</h4>
					<p className="text-xs italic ">Semoga amal ibadah kita selama bulan Ramadhan diterima Allah Subhanahu wa Ta'ala dan dapat menjadi pribadi yang lebih baik & bertaqwa</p>
				</article>
			</section>
		</main>
	);
}

export default App;
