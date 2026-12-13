export function extractMacros(nutrients) {   //hecha por claude. tratar de entender su funcionamiento despues
    const find = (id) => nutrients.find((n) => n.nutrientId === id)?.value ?? 0;
    return {
        calories: find(1008),
        protein: find(1003),
        carbs: find(1005),
        fat: find(1004),
    };
}


//funcion completamente rustica y canaria para calcular los macros totales de una receta (creo q va a funcionar)
export function calculateTotalMacros(foods){
    let totalCalories=0;
    let totalProtein=0;
    let totalCarbs=0;
    let totalFat=0;

    for (const food of foods){  //agarra cada comida del array de alimentos 
        totalCalories+=food.calories;           //y va sumando sus macros 
        totalProtein+=food.protein;
        totalCarbs+=food.carbs;
        totalFat+=food.fat;
    }

    return {        //ta despues armas el objeto q le devolves a la receta para que saque los macros(creo q es correcto)
        calories:totalCalories,
        protein:totalProtein,
        carbs:totalCarbs,
        fat:totalFat
        }

}