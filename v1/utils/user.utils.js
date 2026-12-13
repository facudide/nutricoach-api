// arma el usuario que le mandamos al front campo por campo.
// no devolvemos el documento entero de mongoose para que el password no se escape nunca
// (en el login lo traemos con select("+password") para comparar, por eso es importante filtrar aca).
export const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    surname: user.surname,
    username: user.username,
    age: user.age,
    email: user.email,
    role: user.role,
    plan: user.plan,
    price: user.price, // solo lo tienen los trainers, si es undefined el JSON lo omite
    trainer: user.trainer,
    imageURL: user.imageURL,
});
