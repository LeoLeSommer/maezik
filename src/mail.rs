use laravel::mail::Mailable;

#[derive(Mailable)]
#[mail(subject = "Your Maezik sign-in link")]
pub struct MagicLink {
    pub url: String,
}
