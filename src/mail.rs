use laravel::mail::Mailable;

#[derive(Mailable)]
#[mail(subject = "Your Maezik sign-in code: {code}")]
pub struct MagicLink {
    pub code: String,
    pub url: String,
}
