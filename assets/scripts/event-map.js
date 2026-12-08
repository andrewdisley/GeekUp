document.querySelectorAll('.event-map[data-src]').forEach(async function (element) {
	const response = await fetch(element.dataset.src);
	if (!response.ok) return;
	const data = await response.json();

	element.replaceChildren();
	const map = L.map(element, { scrollWheelZoom: false, zoomSnap: 0.25 });
	L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
		maxZoom: 19,
		attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
	}).addTo(map);

	const bounds = L.latLngBounds([data.venue.position]);

	data.routes.forEach(function (route) {
		L.polyline(route.path, { color: route.colour, weight: 5, opacity: 0.8 })
			.bindTooltip(route.name, { sticky: true })
			.addTo(map);
		bounds.extend(route.path);
	});

	const labelOffsets = { top: [0, -8], bottom: [0, 8], left: [-8, 0], right: [8, 0] };

	data.places.forEach(function (place) {
		const direction = place.label || 'right';
		L.circleMarker(place.position, { radius: 7, color: '#ffffff', weight: 2, fillColor: '#3B3B3B', fillOpacity: 1 })
			.bindTooltip(place.name + ' <small>' + place.detail + '</small>', { permanent: true, direction: direction, offset: labelOffsets[direction] })
			.addTo(map);
		bounds.extend(place.position);
	});

	L.marker(data.venue.position, { title: data.venue.name, alt: data.venue.name })
		.bindTooltip('<strong>' + data.venue.name + '</strong><br>' + data.venue.detail, { permanent: true, direction: 'right', offset: [12, -24] })
		.addTo(map);

	map.fitBounds(bounds, { paddingTopLeft: [40, 70], paddingBottomRight: [40, 40] });
});
