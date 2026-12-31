const express = require("express");
const Parking = require("./models/parking");
const router = express.Router();

// Express 4 doesn't catch rejected promises, so pass them to the error handler below.
const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const notFound = (res) => res.status(404).send({ error: "Parking doesn't exist!" });

router.get("/parkings", handle(async (req, res) => {
	const parkings = await Parking.find()
	res.send(parkings);
}));

router.get("/parking/:id", handle(async (req, res) => {
	const parking = await Parking.findOne({ _id: req.params.id })
	if (!parking) {
		return notFound(res)
	}
	res.send(parking)
}));

router.post("/parking", handle(async (req, res) => {
	const parking = new Parking({
		name: req.body.name,
		title: req.body.title,
		availableSlot: req.body.availableSlot,
		img: req.body.img
	});
	await parking.save();
	res.send(parking);
}));

router.patch("/parking/:id", handle(async (req, res) => {
	const parking = await Parking.findOne({ _id: req.params.id })
	if (!parking) {
		return notFound(res)
	}

	if (req.body.title) {
		parking.title = req.body.title
	}

	// 0 is a valid value: the car park is full
	if (req.body.availableSlot !== undefined) {
		parking.availableSlot = req.body.availableSlot
	}

	if (req.body.name) {
		parking.name = req.body.name
	}

	if (req.body.img) {
		parking.img = req.body.img
	}

	await parking.save()
	res.send(parking)
}));

router.delete("/parking/:id", handle(async (req, res) => {
	await Parking.deleteOne({ _id: req.params.id })
	res.status(204).send()
}));

router.use((err, req, res, next) => {
	if (err.name === "ValidationError") {
		return res.status(400).send({ error: err.message })
	}
	if (err.name === "CastError") {
		// The id in the URL isn't a valid MongoDB id
		return notFound(res)
	}
	console.error(err)
	res.status(500).send({ error: "Something went wrong" })
});

module.exports = router;
