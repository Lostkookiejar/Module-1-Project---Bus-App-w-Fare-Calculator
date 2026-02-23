
//runs on startup
async function startUp(){

  //todo - ask instructor why i can't get this variable from outside the function
  const routeSelect = document.getElementById("route-select");
  const stopSelect = document.getElementById("stop-select");
  stopSelect.style.display = "none";

  //fetch routeIds from api
  const response = await fetch('https://rt.data.gov.hk/v2/transport/nlb/route.php?action=list');
  const data = await response.json();
  //response.json() returns an object with an array with all the data in it, so const routes is here to be assigned to said array
  const routes = data.routes;

  //fills the routeSelect select tag with all the routes available
  for(const route of routes){
    const option = document.createElement("option");
    option.value = `${route.routeId}`;
    option.innerHTML  = `${route.routeName_e}`;
    routeSelect.appendChild(option);
  }
}


//runs everytime the routeSelect select tag is changed. Does not run when the same option is selected again.
function refreshStops(){

  const routeSelect = document.getElementById("route-select");
  const stopSelect = document.getElementById("stop-select");
  var div = document.getElementById("arrivalInfo");
  stopSelect.value = '';
  div.innerHTML = '';

  if (routeSelect.value !== "default"){
    stopSelect.style.display = "block";
    stopSelect.value = 'default';
    stopSelect.innerHTML = '<option selected>Select Stop</option>';
    getStops();
  } else {
    stopSelect.style.display = "none";
  }
}


//refer to refreshStops()
async function getStops(){

  const routeSelect = document.getElementById("route-select");
  const stopSelect = document.getElementById("stop-select");

 //get value of selected route from routeSelect select tag
  var routeId = routeSelect.value;
  
  //routeId is used as a query parameter in the url
  const response = await fetch(`https://rt.data.gov.hk/v2/transport/nlb/stop.php?action=list&routeId=${routeId}`);
  const data = await response.json();
  const stops = data.stops;
  
  for (const stop of stops){
    const option = document.createElement("option");
    option.value = `${stop.stopId}`;
    option.innerHTML = `${stop.stopName_e}`;
    stopSelect.appendChild(option);
  }
}

async function getBuses(){

  const routeSelect = document.getElementById("route-select");
  const stopSelect = document.getElementById("stop-select");
  var div = document.getElementById("arrivalInfo");
  var routeId = routeSelect.value;
  var stopId = stopSelect.value;

  const response = await fetch(`https://rt.data.gov.hk/v2/transport/nlb/stop.php?action=estimatedArrivals&routeId=${routeId}&stopId=${stopId}`);
  const data = await response.json();
  const buses = data.estimatedArrivals;

  try {
    if (buses.length > 0){
      let arrivalTimeString = '';
      for (const bus of buses){
        arrivalTimeString += `Next Bus: ${bus.estimatedArrivalTime}<br/>`;
      }
      div.innerHTML = `<p class = "lead">${arrivalTimeString}</p>`;
    } else if (buses.length = 0) {
      div.innerHTML = `<p class = "lead">${data.message}</p>`
    }
  } catch (error) {
    div.innerHTML = '';
  }
}


function refreshBuses(){
  var div = document.getElementById("arrivalInfo");
  const stopSelect = document.getElementById("stop-select");
  if (stopSelect.value !== 'default'){
    div.innerHTML = 'Loading...'
    getBuses();
  } else {
    div.innerHTML = '';
  }

}

