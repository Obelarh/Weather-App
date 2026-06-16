import express from "express";
import axios from "axios";
import bodyParser from "body-parser";

const app = express();
const port = 3000;
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

const GEO_API_URL = "https://geocoding-api.open-meteo.com/v1/";
const weather_API_URL = "https://api.open-meteo.com/v1/forecast";

app.get("/", (req, res) => {
  res.render("index.ejs");
});

app.post("/weather", async (req, res) => {
  try {
    const city = req.body.city;
    const response = await axios.get(
      GEO_API_URL + `search?name=${city}&count=1`,
    );
    if (!response.data.results || response.data.results.length === 0) {
      throw new Error("City not found");
    }
    const result = response.data.results[0];
    const latitude = result.latitude;
    const longitude = result.longitude;

    const weather_response = await axios.get(
      weather_API_URL +
        `?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
    );

    const weather_result = weather_response.data.current_weather;

    const temperature = weather_result.temperature;
    const windspeed = weather_result.windspeed;
    const time = weather_result.time;
    const weathercode = weather_result.weathercode;
    res.render("result.ejs", {
      city,
      temperature,
      windspeed,
      time,
      weathercode,
    });
  } catch (error) {
    res.render("result.ejs", {
      city: req.body.city,
      error: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
