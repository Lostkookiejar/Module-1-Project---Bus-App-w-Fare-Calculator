async function fetchUrl(url){
  const response = await fetch(url);
  const json = await response.json();
  return json;
}







function startUp(){

  const routeSelect = document.getElementById("route-select");
  const startSelect = document.getElementById("start-select");
  const endSelect = document.getElementById("end-select");


  //store routeIDs into 'Select Route' select
  const data = fetchUrl('https://rt.data.gov.hk/v2/transport/nlb/route.php?action=list')
    .then((arrivalData) => {
      var routes = arrivalData.routes;
      
      for (const route of routes){
        const option = document.createElement("option");
        option.value = route.routeId;
        option.innerHTML = route.routeName_e;
        routeSelect.appendChild(option);
      }
      startSelect.style.display = 'none';
      endSelect.style.display = 'none';
    })
}














function refreshStart(){
 
  const routeSelect = document.getElementById("route-select");
  const startSelect = document.getElementById("start-select");
  const endSelect = document.getElementById("end-select");
  const fareMessage = document.getElementById("fare-message");

  endSelect.style.display = 'none';
  fareMessage.style.display = 'none';

  if (routeSelect.value !== 'default'){

    //if a route is selected
    startSelect.style.display = 'inline';
    startSelect.innerHTML = '<option value = "default" selected>Select Starting Stop</option>';

    const routeId = routeSelect.value;
    getStart(routeId, startSelect);

  } else {

    //if a route is not selected
    startSelect.style.display = 'none';
  }
}











function getStart(routeId, startSelect){

  const data = fetchUrl(`https://rt.data.gov.hk/v2/transport/nlb/stop.php?action=list&routeId=${routeId}`)
    .then(data => {
      var stops = data.stops

      for (const stop of stops){
        const option = document.createElement("option")
        option.value = stop.stopId;
        option.innerHTML = stop.stopName_e;
        startSelect.appendChild(option);
      }
    })
}













function refreshEnd(){
  const routeSelect = document.getElementById("route-select");
  const startSelect = document.getElementById("start-select");
  const endSelect = document.getElementById("end-select");
  const fareMessage = document.getElementById("fare-message");

  fareMessage.style.display = 'none'

  if (startSelect.value !== 'default'){

    //if a starting stop is selected
    endSelect.innerHTML = '<option value = "default" selected>Select Ending Stop</option>'
    endSelect.style.display = 'inline'
    
    const routeId = routeSelect.value;
    var start = startSelect.value;
    getEnd(routeId, start, endSelect);

  } else {

    //if the default stop is selected
    endSelect.style.display = 'none';
  }
}













function getEnd(routeId, start, endSelect){

  //trim the array to start at the stop after startSelect.value
  const data = fetchUrl(`https://rt.data.gov.hk/v2/transport/nlb/stop.php?action=list&routeId=${routeId}`)
  .then(data => {

    var stops = data.stops;

    for (const [i, stop] of stops.entries()){
      if (stop.stopId === start){
        var startIndex = i+1;
        break;
      }
    }

    var trimStops = stops.slice(startIndex);

    for (const stop of trimStops){
      const option = document.createElement("option");
      option.value = stop.stopId;
      option.innerHTML = stop.stopName_e;
      endSelect.appendChild(option);
    }
  })
}












function refreshMessage(){
  const routeSelect = document.getElementById("route-select");
  const startSelect = document.getElementById("start-select");
  const endSelect = document.getElementById("end-select");
  const fareMessage = document.getElementById("fare-message");

  if (endSelect.value !== 'default'){

    //if an ending stop is selected
    fareMessage.style.display = 'inline'
    fareMessage.innerHTML = '<p class = "lead">Loading...</p>'

    const routeId = routeSelect.value;
    const start = startSelect.value;
    const end = endSelect.value;
    calcFare(routeId,start,end,fareMessage)

  } else{

    //if default ending stop is selected
    fareMessage.style.display = 'none'
  }
}







function calcFare(routeId, start, end, fareMessage){

  const data = fetchUrl(`https://rt.data.gov.hk/v2/transport/nlb/stop.php?action=list&routeId=${routeId}`)
    .then(data => {
      var stops = data.stops

      for (const [i, stop] of stops.entries()) {
        if (stop.stopId === start) {
          var startIndex = i;
          break;
        }
      }

      for (const [i, stop] of stops.entries()) {
        if (stop.stopId === end) {
          var endIndex = i + 1;
          break;
        }
      }

      var array = stops.slice(startIndex, endIndex);

      let fareArray = [];

      const checkbox = document.getElementById('isHoliday');
      const isHoliday = checkbox.checked;
    
      fareArray.push(isHoliday ? array[0].fareHoliday : array[0].fare);
      console.log(fareArray);
    
      for (i = 1; i < array.length; i++) {
        if (array[i].fare !== array[i - 1].fare) {
          fareArray.push(isHoliday ? array[i].fareHoliday : array[i].fare);
        }
      }
      let fare = 0;
    
      for (const ele of fareArray) {
        const num = parseFloat(ele);
        fare += num;
      }
      console.log(fare);
    
      const fareMessage = document.getElementById('fare-message');
      if (fare === 0) {
        fareMessage.innerHTML = isHoliday
          ? `<p class = "lead">this route only operational during normal days</p>`
          : `<p class = "lead">this route is only operational during holidays</p>`;
      } else {
        const day = isHoliday ? 'a holiday ' : 'a working day';
        fareMessage.innerHTML = `<p class = "lead">Your total bus fare during ${day} is : ${fare}</p>`;
      }
    })
}